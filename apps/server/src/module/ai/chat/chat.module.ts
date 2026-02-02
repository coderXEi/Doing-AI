import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatAgentEntity } from './entities/chat.entity';
import { SessionEntity } from 'src/module/ai/session/entities/session.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChatAgentEntity, SessionEntity, MessageEntity])],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
