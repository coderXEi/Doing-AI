import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatEntity } from './entities/chat.entity';
import { SessionEntity } from 'src/module/ai/session/entities/session.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChatEntity, SessionEntity, MessageEntity])],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
