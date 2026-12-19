import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProviderService } from './provider.service';
import {
  CreateProviderDto,
  ProviderModelDto,
  SetModelPreferenceDto,
  SyncProviderModelsDto,
  ToggleProviderDto,
  UpdateProviderDto,
} from './dto/provider.dto';
import { RequireRole } from 'src/common/decorators/require-role.decorator';
import { User, UserDto } from 'src/module/system/user/user.decorator';

@ApiTags('AI Provider')
@ApiBearerAuth()
@Controller('ai/provider')
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  private resolveUserId(user: any): string {
    return String(user?.user?.userId || user?.userId || user?.user?.id || user?.id || '');
  }

  @ApiOperation({ summary: '获取当前用户可用模型列表' })
  @Get('available')
  async listAvailableModels(@User() user: UserDto) {
    return await this.providerService.findAvailableModels(this.resolveUserId(user));
  }

  @ApiOperation({ summary: '获取当前用户模型偏好' })
  @Get('preference')
  async getPreference(@User() user: UserDto) {
    return await this.providerService.getPreference(this.resolveUserId(user));
  }

  @ApiOperation({ summary: '设置当前用户模型偏好' })
  @ApiBody({ type: SetModelPreferenceDto })
  @Put('preference')
  async setPreference(@Body() body: SetModelPreferenceDto, @User() user: UserDto) {
    return await this.providerService.setPreference(this.resolveUserId(user), body);
  }

  @ApiOperation({ summary: '初始化内置 DeepSeek Provider 与默认模型' })
  @Post('bootstrap-builtin')
  @RequireRole('admin')
  async bootstrapBuiltinProviders() {
    return await this.providerService.bootstrapBuiltinProviders();
  }

  @ApiOperation({ summary: '列出服务商（支持分页）' })
  @Get()
  @RequireRole('admin')
  async listProviders(
    @Query('page') page = 1,
    @Query('pageSize') pageSize = 20,
    @Query('name') name?: string,
    @Query('enabled') enabled?: string,
    @Query('userId') userId?: string,
  ) {
    return await this.providerService.findAll({
      page: Number(page),
      pageSize: Number(pageSize),
      name,
      enabled,
      userId: userId || undefined,
    });
  }

  @ApiOperation({ summary: '创建服务商' })
  @ApiBody({ type: CreateProviderDto })
  @Post()
  @RequireRole('admin')
  async createProvider(@Body() body: CreateProviderDto) {
    return await this.providerService.createProvider(body);
  }

  @ApiOperation({ summary: '获取服务商模型列表' })
  @Get(':provider/models')
  @RequireRole('admin')
  async listProviderModels(@Param('provider') provider: string) {
    return await this.providerService.listModels(provider);
  }

  @ApiOperation({ summary: '新增或更新服务商模型' })
  @ApiBody({ type: ProviderModelDto })
  @Post(':provider/models')
  @RequireRole('admin')
  async upsertProviderModel(@Param('provider') provider: string, @Body() body: ProviderModelDto) {
    return await this.providerService.upsertModel(provider, body);
  }

  @ApiOperation({ summary: '删除服务商模型' })
  @Delete(':provider/models/:modelId')
  @RequireRole('admin')
  async deleteProviderModel(
    @Param('provider') provider: string,
    @Param('modelId') modelId: string,
  ) {
    return await this.providerService.deleteModel(provider, modelId);
  }

  @ApiOperation({ summary: '同步指定服务商的模型列表' })
  @ApiBody({ type: SyncProviderModelsDto })
  @Post(':provider/models/sync')
  @RequireRole('admin')
  async syncModels(@Param('provider') provider: string, @Body() body: SyncProviderModelsDto) {
    return await this.providerService.syncModels(provider, body?.userId);
  }

  @ApiOperation({ summary: '获取服务商详情（使用 provider 字段）' })
  @Get(':provider')
  @RequireRole('admin')
  async getProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.findOneByProvider(provider, userId);
  }

  @ApiOperation({ summary: '更新服务商' })
  @ApiBody({ type: UpdateProviderDto })
  @Put(':provider')
  @RequireRole('admin')
  async updateProvider(@Param('provider') provider: string, @Body() body: UpdateProviderDto) {
    return await this.providerService.updateProvider(provider, body);
  }

  @ApiOperation({ summary: '删除服务商（软删除）' })
  @Delete(':provider')
  @RequireRole('admin')
  async deleteProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.deleteProvider(provider, userId);
  }

  @ApiOperation({ summary: '开启/关闭服务商' })
  @ApiBody({ type: ToggleProviderDto })
  @Patch(':provider/toggle')
  @RequireRole('admin')
  async toggleProvider(@Param('provider') provider: string, @Body() body: ToggleProviderDto) {
    return await this.providerService.toggleProvider(provider, body.isEnabled, body.userId);
  }
}
