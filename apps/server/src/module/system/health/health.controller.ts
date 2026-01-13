import { Controller, Get } from '@nestjs/common';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';

@Controller()
export class HealthController {
  @Get('health')
  @NotRequireAuth()
  health() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
