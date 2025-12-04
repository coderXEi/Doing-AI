import { Controller, Get, Post, Body, Put, Param, Delete, Query, Patch, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ProviderService } from './provider.service';
import { CreateProviderDto, UpdateProviderDto, ToggleProviderDto } from './dto/provider.dto';

@ApiTags('AI 服务商管理')
@ApiBearerAuth()
@Controller('ai/providers')
export class ProviderController {
  constructor(private readonly providerService: ProviderService) {}

  @ApiOperation({ summary: '获取服务商模板' })
  @Get('templates')
  getTemplates() {
    return this.providerService.getProviderTemplates();
  }

  @ApiOperation({ summary: '创建 AI 服务商' })
  @ApiBody({ type: CreateProviderDto })
  @Post()
  create(@Body() data: CreateProviderDto) {
    return this.providerService.createProvider(data);
  }

  @ApiOperation({ summary: '获取所有 AI 服务商' })
  @ApiQuery({ name: 'includeDisabled', required: false, type: Boolean, description: '是否包括已禁用的服务商' })
  @Get()
  findAll(@Query('includeDisabled') includeDisabled?: boolean) {
    return this.providerService.findAll(includeDisabled);
  }

  @ApiOperation({ summary: '获取可用的 AI 服务商' })
  @Get('available')
  getAvailable() {
    return this.providerService.getAvailableProviders();
  }

  @ApiOperation({ summary: '批量健康检查' })
  @Post('health-check/batch')
  batchHealthCheck() {
    return this.providerService.batchHealthCheck();
  }

  @ApiOperation({ summary: '根据类型获取服务商' })
  @Get('type/:type')
  findByType(@Param('type') type) {
    return this.providerService.findByType(type);
  }

  @ApiOperation({ summary: '根据 ID 获取服务商' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.providerService.findById(+id);
  }

  @ApiOperation({ summary: '更新 AI 服务商' })
  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateProviderDto) {
    return this.providerService.updateProvider(+id, data);
  }

  @ApiOperation({ summary: '删除 AI 服务商' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.providerService.deleteProvider(+id);
  }

  @ApiOperation({ summary: '启用/禁用服务商' })
  @ApiBody({ type: ToggleProviderDto })
  @Patch(':id/toggle')
  toggle(
    @Param('id') id: string, 
    @Body() data: ToggleProviderDto
  ) {
    return this.providerService.toggleProvider(+id, data.isEnabled, data.updatedBy);
  }

  @ApiOperation({ summary: '健康检查' })
  @Post(':id/health-check')
  healthCheck(@Param('id') id: string) {
    return this.providerService.healthCheck(+id);
  }
}
