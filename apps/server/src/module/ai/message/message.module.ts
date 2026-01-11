import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageEntity } from './entities/message.entity';
// import { MessageGroupEntity } from './entities/message-group.entity';
// import { MessagePluginEntity } from './entities/message-plugin.entity';
// import { MessageTTSEntity } from './entities/message-tts.entity';
// import { MessageTranslateEntity } from './entities/message-translate.entity';
// import { MessageFileEntity } from './entities/message-file.entity';
// import { MessageQueryEntity } from './entities/message-query.entity';
// import { MessageQueryChunkEntity } from './entities/message-query-chunk.entity';
// import { MessageChunkEntity } from './entities/message-chunk.entity';
import { MessageController } from './message.controller';
import { MessageService } from './message.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MessageEntity,
      // MessageGroupEntity,
      // MessagePluginEntity,
      // MessageTTSEntity,
      // MessageTranslateEntity,
      // MessageFileEntity,
      // MessageQueryEntity,
      // MessageQueryChunkEntity,
      // MessageChunkEntity,
    ]),
  ],
  controllers: [MessageController],
  providers: [MessageService],
  exports: [MessageService],
})
export class MessageModule {}
