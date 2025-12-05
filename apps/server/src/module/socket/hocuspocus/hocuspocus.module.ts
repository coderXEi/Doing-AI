import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Hocuspocus } from '@hocuspocus/server';
import { Database } from '@hocuspocus/extension-database';
import { DocumentCollaborateEntity } from 'src/module/feature/document/entities/document-collaborate.entity';
import { HocuspocusGateway } from './hocuspocus.gateway';
import { Repository } from 'typeorm';

// 从文档名提取 documentId
function extractDocumentId(documentName: string): string | null {
  const match = documentName.match(/^document-collaborate-(.+)$/);
  return match ? match[1] : null;
}

@Global()
@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([DocumentCollaborateEntity])],
  providers: [
    {
      provide: 'HOCUSPOCUS_SERVER',
      inject: [ConfigService, getRepositoryToken(DocumentCollaborateEntity)],
      useFactory: async (
        configService: ConfigService,
        collaborateRepo: Repository<DocumentCollaborateEntity>,
      ): Promise<Hocuspocus> => {
        Logger.log('Initializing Hocuspocus Server');

        try {
          // 创建 Hocuspocus 服务器
          const server = new Hocuspocus({
            name: 'document-collaborate',

            // 可选：添加认证
            async onAuthenticate(data) {
              const { token } = data;
              // TODO: 实现认证逻辑
              // if (!token || !isValidToken(token)) {
              //   throw new Error('Unauthorized');
              // }
            },

            // 监听文档变化
            async onChange(data) {
              Logger.log(`Document changed: ${data.documentName}`);
            },

            // 使用官方 Database 扩展
            extensions: [
              new Database({
                // 获取数据 - 使用 TypeORM
                fetch: async ({ documentName }) => {
                  // eslint-disable-next-line no-async-promise-executor
                  return new Promise(async (resolve, reject) => {
                    try {
                      const documentId = extractDocumentId(documentName);
                      if (!documentId) {
                        resolve(null);
                        return;
                      }

                      const collaborate = await collaborateRepo.findOne({
                        where: { documentId },
                        order: { version: 'DESC' },
                      });

                      Logger.log(`Fetched document: ${documentId}, found: ${!!collaborate}`);

                      if (collaborate?.value) {
                        resolve(new Uint8Array(collaborate.value));
                      } else {
                        resolve(null);
                      }
                    } catch (error) {
                      Logger.error(`Error fetching document ${documentName}:`, error);
                      reject(error);
                    }
                  });
                },

                // 存储数据 - 使用 TypeORM
                store: async ({ documentName, state }) => {
                  try {
                    const documentId = extractDocumentId(documentName);
                    if (!documentId) return;

                    const stateBuffer = Buffer.from(state);
                    let collaborate = await collaborateRepo.findOne({
                      where: { documentId },
                      order: { version: 'DESC' },
                    });

                    if (collaborate) {
                      // 更新现有记录
                      collaborate.value = stateBuffer;
                      collaborate.valueSize = stateBuffer.length;
                    } else {
                      // 创建新记录
                      collaborate = collaborateRepo.create({
                        documentId,
                        value: stateBuffer,
                        valueSize: stateBuffer.length,
                        version: 1,
                      });
                    }

                    await collaborateRepo.save(collaborate);
                    Logger.log(
                      `Stored document: ${documentId}, size: ${stateBuffer.length} bytes, version: ${collaborate.version}`,
                    );
                  } catch (error) {
                    Logger.error(`Error storing document ${documentName}:`, error);
                    throw error;
                  }
                },
              }),
            ],
          });

          Logger.log('Hocuspocus Server initialized successfully');
          return server;
        } catch (err) {
          Logger.error('Failed to initialize Hocuspocus Server', err);

          // 返回一个空服务器作为降级
          return new Hocuspocus({
            name: 'document-collaborate-fallback',
          });
        }
      },
    },
    HocuspocusGateway,
  ],
  exports: ['HOCUSPOCUS_SERVER', HocuspocusGateway],
})
export class HocuspocusModule {}
