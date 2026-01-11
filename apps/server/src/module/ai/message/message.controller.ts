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
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { CreateMessageDto, ListMessagesDto, ToggleMessageFavoriteDto } from './dto';
import { MessageService } from './message.service';

@ApiTags('AI Message')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai/message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  /**
   * @description Create message
   * @descCN 创建消息
   * @param body - Message creation data
   * @param user - User object
   * @returns Created message
   */
  @ApiOperation({ summary: '创建消息 | Create message' })
  @ApiBody({ type: CreateMessageDto })
  @Post()
  async create(@Body() body: CreateMessageDto, @User() user: UserDto) {
    try {
      return await this.messageService.createMessage(body, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create message', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description List messages with pagination
   * @descCN 获取消息列表（分页）
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated messages list
   */
  @ApiOperation({ summary: '获取消息列表 | List messages' })
  @Get()
  async list(@Query() query: ListMessagesDto, @User() user: UserDto) {
    try {
      return await this.messageService.listMessages(query, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to get messages', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get single message
   * @descCN 获取单个消息
   * @param id - Message ID
   * @param user - User object
   * @returns Message data
   */
  @ApiOperation({ summary: '获取消息详情 | Get message' })
  @Get(':id')
  async get(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.messageService.getMessage(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get message', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description List messages by session
   * @descCN 按会话获取消息列表
   * @param sessionId - Session ID
   * @param user - User object
   * @returns Messages list
   */
  @ApiOperation({ summary: '按会话获取消息 | List messages by session' })
  @Get('session/:sessionId')
  async getBySession(@Param('sessionId') sessionId: string, @User() user: UserDto) {
    try {
      return await this.messageService.listMessagesBySession(sessionId, user);
    } catch (error) {
      throw new HttpException('Failed to get messages', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Toggle message favorite status
   * @descCN 切换消息收藏状态
   * @param id - Message ID
   * @param body - Toggle data
   * @param user - User object
   * @returns Updated message
   */
  @ApiOperation({ summary: '切换消息收藏状态 | Toggle message favorite' })
  @ApiBody({ type: ToggleMessageFavoriteDto })
  @Put(':id/favorite')
  async toggleFavorite(
    @Param('id') id: string,
    @Body() body: ToggleMessageFavoriteDto,
    @User() user: UserDto,
  ) {
    try {
      return await this.messageService.toggleFavorite(id, body, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException(
        'Failed to toggle message favorite',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Delete message
   * @descCN 删除消息
   * @param id - Message ID
   * @param user - User object
   * @returns Success status
   */
  @ApiOperation({ summary: '删除消息 | Delete message' })
  @Delete(':id')
  async remove(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.messageService.deleteMessage(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to delete message', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
