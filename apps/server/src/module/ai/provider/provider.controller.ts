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

  /**
   * @description List providers (paginated)
   * @descCN 列出服务商（支持分页）
   * @param page - Page number
   * @param pageSize - Items per page
   * @param name - Filter by name
   * @param enabled - Filter by enabled status
   * @param userId - User id (optional)
   * @returns Paginated list of providers
   */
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

  /**
   * @description Get provider details by provider identifier
   * @descCN 获取服务商详情（使用 provider 字段）
   * @param provider - Provider identifier
   * @param userId - User id (optional)
   * @returns Provider details
   */
  @ApiOperation({ summary: '获取服务商详情（使用 provider 字段）' })
  @Get(':provider')
  async getProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.findOneByProvider(
      provider,
      userId ? Number(userId) : undefined,
    );
  }

  /**
   * @description Create provider
   * @descCN 创建服务商
   * @param body - Provider creation data
   * @returns Created provider
   */
  @ApiOperation({ summary: '创建服务商' })
  @ApiBody({ type: CreateProviderDto })
  @Post()
  async createProvider(@Body() body: CreateProviderDto) {
    return await this.providerService.createProvider(body);
  }

  /**
   * @description Update provider
   * @descCN 更新服务商
   * @param provider - Provider identifier
   * @param body - Update data
   * @returns Updated provider
   */
  @ApiOperation({ summary: '更新服务商' })
  @ApiBody({ type: UpdateProviderDto })
  @Put(':provider')
  async updateProvider(@Param('provider') provider: string, @Body() body: UpdateProviderDto) {
    return await this.providerService.updateProvider(provider, body);
  }

  /**
   * @description Delete provider (soft delete)
   * @descCN 删除服务商（软删除）
   * @param provider - Provider identifier
   * @param userId - User id (optional)
   * @returns Success status
   */
  @ApiOperation({ summary: '删除服务商（软删除）' })
  @Delete(':provider')
  async deleteProvider(@Param('provider') provider: string, @Query('userId') userId?: string) {
    return await this.providerService.deleteProvider(provider, userId ? Number(userId) : undefined);
  }

  /**
   * @description Toggle provider enabled status
   * @descCN 开启/关闭服务商
   * @param provider - Provider identifier
   * @param body - Toggle data (isEnabled, userId)
   * @returns Updated provider
   */
  @ApiOperation({ summary: '开启/关闭服务商' })
  @ApiBody({ type: ToggleProviderDto })
  @Patch(':provider/toggle')
  async toggleProvider(@Param('provider') provider: string, @Body() body: ToggleProviderDto) {
    return await this.providerService.toggleProvider(provider, body.isEnabled, body.userId);
  }

  /**
   * @description Sync models for provider
   * @descCN 同步指定服务商的模型列表
   * @param provider - Provider identifier
   * @param body - Sync data (userId)
   * @returns Import result
   */
  @ApiOperation({ summary: '同步指定服务商的模型列表' })
  @ApiBody({ type: SyncProviderModelsDto })
  @Post(':provider/models/sync')
  async syncModels(@Param('provider') provider: string, @Body() body: SyncProviderModelsDto) {
    return await this.providerService.syncModels(provider, body.userId);
  }
}
