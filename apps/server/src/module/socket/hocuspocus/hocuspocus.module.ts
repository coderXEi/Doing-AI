import { Module, Global, Logger } from '@nestjs/common';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Hocuspocus } from '@hocuspocus/server';
import { Database } from '@hocuspocus/extension-database';
import { DocumentCollaborateEntity } from 'src/module/feature/document/entities/document-collaborate.entity';
import { DocumentService, DocumentPermission } from 'src/module/feature/document/document.service';
import { DocumentModule } from 'src/module/feature/document/document.module';
import { HocuspocusGateway } from './hocuspocus.gateway';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/module/system/user/entities/sys-user.entity';

// 从文档名提取 documentId
function extractDocumentId(documentName: string): string | null {
  const match = documentName.match(/^document-collaborate-(.+)$/);
  return match ? match[1] : null;
}

@Global()
@Module({
  imports: [
    ConfigModule,
    DocumentModule,
    TypeOrmModule.forFeature([DocumentCollaborateEntity, UserEntity]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (config: ConfigService) => ({
        secret: config.get('jwt.secretkey'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    {
      provide: 'HOCUSPOCUS_SERVER',
      inject: [
        ConfigService,
        getRepositoryToken(DocumentCollaborateEntity),
        getRepositoryToken(UserEntity),
        JwtService,
        DocumentService,
      ],
      useFactory: async (
        configService: ConfigService,
        collaborateRepo: Repository<DocumentCollaborateEntity>,
        userRepo: Repository<UserEntity>,
        jwtService: JwtService,
        documentService: DocumentService,
      ): Promise<Hocuspocus> => {
        Logger.log('Initializing Hocuspocus Server');

        // 获取 JWT 密钥
        const jwtSecret = configService.get('jwt.secretkey');

        try {
          // 创建 Hocuspocus 服务器
          const server = new Hocuspocus({
            name: 'document-collaborate',

            // 认证逻辑 - 验证 JWT token、用户身份和文档权限
            async onAuthenticate(data) {
              const { token, documentName } = data;
              Logger.log(`Authentication attempt with token: ${token ? 'provided' : 'missing'}`);

              if (!token) {
                throw new Error('No token provided');
              }

              try {
                // 1. 验证 JWT token
                const payload: any = jwtService.verify(token.replace('Bearer ', ''), {
                  secret: jwtSecret,
                });

                const userId = payload.id || payload.userId || payload.user?.id;

                if (!payload || !userId) {
                  throw new Error('Invalid token payload');
                }

                // 2. 从数据库获取用户信息
                const user = await userRepo.findOne({
                  where: { id: userId },
                  select: ['id', 'userName', 'nickName', 'email', 'avatar'],
                });

                if (!user) {
                  throw new Error('User not found');
                }

                // // 3. 验证用户是否有该文档的访问权限（复用 DocumentService）
                // const documentId = extractDocumentId(documentName);
                // if (documentId) {
                //   const permissionResult = await documentService._checkDocumentPermission(
                //     documentId,
                //     user.userId,
                //     DocumentPermission.EDIT,
                //   );

                //   if (!permissionResult.hasPermission) {
                //     Logger.warn(
                //       `Permission denied for user ${user.userName} on document ${documentId}: ${permissionResult.reason}`,
                //     );
                //     throw new Error(permissionResult.reason || 'Permission denied');
                //   }
                // }

                // Logger.log(
                //   `User authenticated: ${user.userName} (ID: ${user.userId}) for document: ${documentId}`,
                // );

                // 将用户信息存储到上下文中，用于后续处理
                return {
                  user: {
                    id: user.id,
                    name: user.nickName || user.userName,
                    email: user.email,
                    avatar: user.avatar,
                  },
                };
              } catch (error) {
                Logger.error(`Authentication failed: ${error.message}`);
                throw new Error(error.message || 'Authentication failed');
              }
            },

            // 连接成功后记录日志
            async onConnect(data) {
              const { documentName, context } = data;
              const userData = context?.user;

              if (userData) {
                Logger.log(`User ${userData.name} connected to ${documentName}`);
              }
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
