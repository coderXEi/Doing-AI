import { Module } from '@nestjs/common';
import { MainService } from './main.service';
import { MainController } from './main.controller';
import { AuthModule } from '../system/auth/auth.module';

@Module({
  controllers: [MainController],
  providers: [MainService, AuthModule],
})
export class MainModule {}
