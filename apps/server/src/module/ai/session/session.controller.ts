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
import { SessionService } from './session.service';
import {
  CreateSessionDto,
  CreateSessionGroupDto,
  ListSessionGroupsDto,
  ListSessionsDto,
  UpdateSessionDto,
  UpdateSessionGroupDto,
} from './dto';

@ApiTags('AI Session')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('ai/session')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  // /**
  //  * @description Create session group
  //  * @descCN 创建会话组
  //  * @param body - Group creation data
  //  * @param user - User object
  //  * @returns Created group
  //  */
  // @ApiOperation({ summary: 'Create session group' })
  // @ApiBody({ type: CreateSessionGroupDto })
  // @Post('groups')
  // async createGroup(@Body() body: CreateSessionGroupDto, @User() user: UserDto) {
  //   try {
  //     return await this.sessionService.createGroup(body, user);
  //   } catch (error) {
  //     if (error instanceof BadRequestException) {
  //       throw error;
  //     }
  //     throw new HttpException('Failed to create session group', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  // /**
  //  * @description List session groups
  //  * @descCN 获取会话组列表
  //  * @param query - Query parameters
  //  * @param user - User object
  //  * @returns Paginated groups list
  //  */
  // @ApiOperation({ summary: 'List session groups' })
  // @Get('groups')
  // async listGroups(@Query() query: ListSessionGroupsDto, @User() user: UserDto) {
  //   try {
  //     return await this.sessionService.listGroups(user, query.page, query.pageSize);
  //   } catch (error) {
  //     if (error instanceof BadRequestException) {
  //       throw error;
  //     }
  //     throw new HttpException('Failed to get session groups', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  // /**
  //  * @description Get session group by id
  //  * @descCN 获取会话组
  //  * @param id - Group ID
  //  * @param user - User object
  //  * @returns Group data
  //  */
  // @ApiOperation({ summary: 'Get session group by id' })
  // @Get('groups/:id')
  // async getGroup(@Param('id') id: string, @User() user: UserDto) {
  //   try {
  //     return await this.sessionService.getGroup(id, user);
  //   } catch (error) {
  //     if (error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     throw new HttpException('Failed to get session group', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  // /**
  //  * @description Update session group
  //  * @descCN 更新会话组
  //  * @param id - Group ID
  //  * @param body - Update data
  //  * @param user - User object
  //  * @returns Updated group
  //  */
  // @ApiOperation({ summary: 'Update session group' })
  // @ApiBody({ type: UpdateSessionGroupDto })
  // @Put('groups/:id')
  // async updateGroup(
  //   @Param('id') id: string,
  //   @Body() body: UpdateSessionGroupDto,
  //   @User() user: UserDto,
  // ) {
  //   try {
  //     return await this.sessionService.updateGroup(id, body, user);
  //   } catch (error) {
  //     if (error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     throw new HttpException('Failed to update session group', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  // /**
  //  * @description Delete session group
  //  * @descCN 删除会话组
  //  * @param id - Group ID
  //  * @param user - User object
  //  * @returns Success status
  //  */
  // @ApiOperation({ summary: 'Delete session group' })
  // @Delete('groups/:id')
  // async deleteGroup(@Param('id') id: string, @User() user: UserDto) {
  //   try {
  //     return await this.sessionService.deleteGroup(id, user);
  //   } catch (error) {
  //     if (error instanceof NotFoundException) {
  //       throw error;
  //     }
  //     throw new HttpException('Failed to delete session group', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  /**
   * @description Create session
   * @descCN 创建会话
   * @param body - Session creation data
   * @param user - User object
   * @returns Created session
   */
  @ApiOperation({ summary: 'Create session' })
  @ApiBody({ type: CreateSessionDto })
  @Post()
  async createSession(@Body() body: CreateSessionDto, @User() user: UserDto) {
    try {
      return await this.sessionService.createSession(body, user);
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to create session', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description List sessions
   * @descCN 获取会话列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated sessions list
   */
  @ApiOperation({ summary: 'List sessions' })
  @Get()
  async listSessions(@Query() query: ListSessionsDto, @User() user: UserDto) {
    try {
      return await this.sessionService.listSessions(query, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to get sessions', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get session by id
   * @descCN 获取单个会话
   * @param id - Session ID
   * @param user - User object
   * @returns Session data
   */
  @ApiOperation({ summary: 'Get session by id' })
  @Get(':id')
  async getSession(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.sessionService.getSession(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get session', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update session
   * @descCN 更新会话
   * @param id - Session ID
   * @param body - Update data
   * @param user - User object
   * @returns Updated session
   */
  @ApiOperation({ summary: 'Update session' })
  @ApiBody({ type: UpdateSessionDto })
  @Put(':id')
  async updateSession(
    @Param('id') id: string,
    @Body() body: UpdateSessionDto,
    @User() user: UserDto,
  ) {
    try {
      return await this.sessionService.updateSession(id, body, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update session', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Delete session
   * @descCN 删除会话
   * @param id - Session ID
   * @param user - User object
   * @returns Success status
   */
  @ApiOperation({ summary: 'Delete session' })
  @Delete(':id')
  async deleteSession(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.sessionService.deleteSession(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to delete session', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
