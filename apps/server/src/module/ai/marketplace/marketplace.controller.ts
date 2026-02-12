import { Controller, Get, Post, Body, Param, Delete, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MarketplaceService } from './marketplace.service';
import { CreatePluginDto, QueryPluginDto, UpdatePluginDto } from './dto/marketplace.dto';
import { User, UserDto } from 'src/module/system/user/user.decorator';

@ApiTags('AI Marketplace')
@ApiBearerAuth()
@Controller('ai/marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @ApiOperation({ summary: '获取扩展列表' })
  @Get()
  findAll(@Query() query: QueryPluginDto) {
    return this.marketplaceService.findAll(query);
  }

  @ApiOperation({ summary: '获取分类列表' })
  @Get('categories/list')
  listCategories() {
    return this.marketplaceService.listCategories();
  }

  @ApiOperation({ summary: '获取精选扩展' })
  @Get('featured/list')
  listFeatured(@Query('limit') limit?: number) {
    return this.marketplaceService.listFeatured(limit);
  }

  @ApiOperation({ summary: '获取热门扩展' })
  @Get('popular/list')
  listPopular(@Query('limit') limit?: number) {
    return this.marketplaceService.listPopular(limit);
  }

  @ApiOperation({ summary: '获取已安装扩展' })
  @Get('installed')
  listInstalled(@Query() query: QueryPluginDto, @User() user: UserDto) {
    return this.marketplaceService.listInstalled(query, user);
  }

  @ApiOperation({
    summary: '记录下载',
    description:
      '注意：当前仅记录下载次数，未实现实际文件下载功能。点击下载按钮会增加扩展的 usageCount 计数',
  })
  @Post(':id/download')
  recordDownload(@Param('id') id: string) {
    return this.marketplaceService.recordDownload(id);
  }

  @ApiOperation({ summary: '添加扩展' })
  @Post(':id/install')
  install(@Param('id') id: string, @User() user: UserDto) {
    return this.marketplaceService.installPlugin(id, user);
  }

  @ApiOperation({ summary: '移除扩展' })
  @Delete(':id/install')
  uninstall(@Param('id') id: string, @User() user: UserDto) {
    return this.marketplaceService.uninstallPlugin(id, user);
  }

  @ApiOperation({ summary: '获取扩展详情' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.marketplaceService.findOne(id);
  }

  @ApiOperation({ summary: '创建扩展' })
  @ApiBody({ type: CreatePluginDto })
  @Post()
  create(@Body() createMarketplaceDto: CreatePluginDto) {
    return this.marketplaceService.create(createMarketplaceDto);
  }

  @ApiOperation({ summary: '更新扩展' })
  @ApiBody({ type: UpdatePluginDto })
  @Put(':id')
  update(@Param('id') id: string, @Body() updateMarketplaceDto: UpdatePluginDto) {
    return this.marketplaceService.update(id, updateMarketplaceDto);
  }

  @ApiOperation({ summary: '删除扩展' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.marketplaceService.remove(id);
  }
}
