import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { UsageService } from './usage.service';

@ApiTags('AI Usage')
@ApiBearerAuth()
@Controller('ai/usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get()
  async listUsage(@Query() query: Record<string, any>, @User() user: UserDto) {
    const roles = (user as any)?.roles || (user as any)?.user?.roles || [];
    const isAdmin =
      Array.isArray(roles) &&
      roles.some((role: any) => role === 'admin' || role?.roleKey === 'admin');
    const includeAll = String(query?.all) === 'true' && isAdmin;
    return this.usageService.listUsage(query || {}, this.resolveUserId(user), includeAll);
  }

  private resolveUserId(user: any): string {
    return String(user?.user?.userId || user?.userId || user?.user?.id || user?.id || '');
  }
}
