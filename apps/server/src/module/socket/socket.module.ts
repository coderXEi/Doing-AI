/**
 * WebSocket Module
 * 使用 Hocuspocus 处理协同编辑
 */
import { Module, Global } from '@nestjs/common';
import { HocuspocusModule } from './hocuspocus/hocuspocus.module';

@Global()
@Module({
  imports: [HocuspocusModule],
  exports: [HocuspocusModule],
})
export class SocketModule {}
