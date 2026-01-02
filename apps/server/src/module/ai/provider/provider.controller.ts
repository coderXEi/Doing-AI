import { Controller, Get, Query, Post, Body, Param, Put, Delete, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

import { ProviderService } from './provider.service';
import {
  CreateProviderDto,
  SyncProviderModelsDto,
  UpdateProviderDto,
  ToggleProviderDto,
} from './dto/provider.dto';
import { RequireRole } from 'src/common/decorators/require-role.decorator';

@ApiTags('AI Provider')
@RequireRole('admin')
@Controller('ai/provider')
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  @ApiOperation({ summary: '列出服务商（支持分页）' })
  @Get()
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
      userId: userId ? Number(userId) : undefined,
    });
  }

  @ApiOperation({ summary: '获取服务商详情（使用 provider 字段）' })
  @Get(':provider')
  async getProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.findOneByProvider(
      provider,
      userId ? Number(userId) : undefined,
    );
  }

  @ApiOperation({ summary: '创建服务商' })
  @ApiBody({ type: CreateProviderDto })
  @Post()
  async createProvider(@Body() body: CreateProviderDto) {
    return await this.providerService.createProvider(body);
  }

  @ApiOperation({ summary: '更新服务商' })
  @ApiBody({ type: UpdateProviderDto })
  @Put(':provider')
  async updateProvider(@Param('provider') provider: string, @Body() body: UpdateProviderDto) {
    return await this.providerService.updateProvider(provider, body);
  }

  @ApiOperation({ summary: '删除服务商（软删除）' })
  @Delete(':provider')
  async deleteProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.deleteProvider(provider, userId ? Number(userId) : undefined);
  }

  @ApiOperation({ summary: '开启/关闭服务商' })
  @ApiBody({ type: ToggleProviderDto })
  @Patch(':provider/toggle')
  async toggleProvider(@Param('provider') provider: string, @Body() body: ToggleProviderDto) {
    return await this.providerService.toggleProvider(provider, body.isEnabled, body.userId);
  }

  @ApiOperation({ summary: '同步指定服务商的模型列表' })
  @ApiBody({ type: SyncProviderModelsDto })
  @Post(':provider/models/sync')
  async syncModels(@Param('provider') provider: string, @Body() body: SyncProviderModelsDto) {
    return await this.providerService.syncModels(provider, body.userId);
  }
}
