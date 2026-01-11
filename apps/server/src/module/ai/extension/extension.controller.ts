import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Post,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { CreateExtensionDto, UpdateExtensionDto, ExtensionQueryDto } from './dto/extension.dto';
import { ExtensionService } from './extension.service';
import { ExtensionType } from './entities/extension.entity';

@ApiTags('AI Extension')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai/extension')
export class ExtensionController {
  constructor(private readonly extensionService: ExtensionService) {}

  /**
   * @description Create extension
   * @descCN 创建扩展
   * @param body - Extension creation data
   * @param user - User object
   * @returns Created extension
   */
  @ApiOperation({ summary: 'Create extension' })
  @ApiBody({ type: CreateExtensionDto })
  @Post()
  async create(@Body() body: CreateExtensionDto, @User() user: UserDto) {
    try {
      return await this.extensionService.createExtension(body, user);
    } catch (error) {
      if (error.message === 'Client ID already exists') {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }
      throw new HttpException('Failed to create extension', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get extensions list
   * @descCN 获取扩展列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated extensions list
   */
  @ApiOperation({ summary: 'List extensions' })
  @Get()
  async list(@Query() query: ExtensionQueryDto, @User() user: UserDto) {
    try {
      return await this.extensionService.getExtensions(query, user);
    } catch (error) {
      throw new HttpException('Failed to get extensions', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get extensions by type
   * @descCN 按类型获取扩展
   * @param type - Extension type
   * @param user - User object
   * @returns Extensions list
   */
  @ApiOperation({ summary: 'Get extensions by type' })
  @Get('type/:type')
  async getByType(@Param('type') type: ExtensionType, @User() user: UserDto) {
    try {
      return await this.extensionService.getExtensionsByType(type, user);
    } catch (error) {
      throw new HttpException('Failed to get extensions by type', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get single extension
   * @descCN 获取单个扩展
   * @param id - Extension ID
   * @param user - User object
   * @returns Extension data
   */
  @ApiOperation({ summary: 'Get extension' })
  @Get(':id')
  async get(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.extensionService.getExtension(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get extension', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update extension
   * @descCN 更新扩展
   * @param id - Extension ID
   * @param body - Update data
   * @param user - User object
   * @returns Updated extension
   */
  @ApiOperation({ summary: 'Update extension' })
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: UpdateExtensionDto, @User() user: UserDto) {
    try {
      return await this.extensionService.updateExtension(id, body, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      if (error.message === 'Client ID already exists') {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }
      throw new HttpException('Failed to update extension', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Toggle extension status
   * @descCN 切换扩展状态
   * @param id - Extension ID
   * @param user - User object
   * @returns New status
   */
  @ApiOperation({ summary: 'Toggle extension status' })
  @Put(':id/toggle')
  async toggleStatus(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.extensionService.toggleExtensionStatus(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'Failed to toggle extension status',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Delete extension
   * @descCN 删除扩展
   * @param id - Extension ID
   * @param user - User object
   * @returns Success status
   */
  @ApiOperation({ summary: 'Delete extension' })
  @Delete(':id')
  async remove(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.extensionService.deleteExtension(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to delete extension', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
