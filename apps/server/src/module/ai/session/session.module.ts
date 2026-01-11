import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionController } from './session.controller';
import { SessionService } from './session.service';
import { SessionEntity } from './entities/session.entity';
// import { SessionGroupEntity } from './entities/session-group.entity';
import { MessageEntity } from 'src/module/ai/message/entities/message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SessionEntity, MessageEntity])],
  controllers: [SessionController],
  providers: [SessionService],
  exports: [SessionService],
})
export class SessionModule {}
