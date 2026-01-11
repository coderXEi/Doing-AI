import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { ChatService } from './chat.service';
import { CreateChatDto, ListChatDto, UpdateChatDto } from './dto';

@ApiTags('AI Chat')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  /**
   * @description Create chat
   * @descCN 创建聊天
   * @param body - Chat creation data
   * @param user - User object
   * @returns Created chat
   */
  @ApiOperation({ summary: 'Create chat' })
  @ApiBody({ type: CreateChatDto })
  @Post()
  async create(@Body() body: CreateChatDto, @User() user: UserDto) {
    try {
      return await this.chatService.createChat(body, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create chat ', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description List chat
   * @descCN 获取聊天列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated chat list
   */
  @ApiOperation({ summary: 'List chat' })
  @Get()
  async list(@Query() query: ListChatDto, @User() user: UserDto) {
    try {
      return await this.chatService.listChat(query, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to get chat s', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get default chat
   * @descCN 获取默认聊天
   * @param user - User object
   * @returns Default chat
   */
  @ApiOperation({ summary: 'Get default chat ' })
  @Get('default/chat')
  async getDefaultChat(@User() user: UserDto) {
    try {
      return await this.chatService.getDefaultChat(user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get default chat', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Initialize default chat
   * @descCN 初始化默认聊天
   * @param user - User object
   * @returns Default chat
   */
  @ApiOperation({ summary: 'Initialize default chat' })
  @Post('default/init')
  async initializeDefaultChat(@User() user: UserDto) {
    try {
      return await this.chatService.initializeDefaultChat(user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException(
        'Failed to initialize default chat ',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Get chat
   * @descCN 获取聊天
   * @param id - Chat ID
   * @param user - User object
   * @returns Chat data
   */
  @ApiOperation({ summary: 'Get chat ' })
  @Get(':id')
  async getChat(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.chatService.getChat(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get chat ', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Delete chat
   * @descCN 删除聊天
   * @param id - Chat  ID
   * @param user - User object
   * @returns Success status
   */
  @ApiOperation({ summary: 'Delete chat ' })
  @Delete(':id')
  async deleteChat(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.chatService.deleteChat(id, user);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to delete chat ', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update chat
   * @descCN 更新聊天
   * @param id - Chat  ID
   * @param body - Update data
   * @param user - User object
   * @returns Updated chat
   */
  @ApiOperation({ summary: 'Update chat ' })
  @ApiBody({ type: UpdateChatDto })
  @Put(':id')
  async updateChat(@Param('id') id: string, @Body() body: UpdateChatDto, @User() user: UserDto) {
    try {
      return await this.chatService.updateChat(id, body, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update chat ', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
