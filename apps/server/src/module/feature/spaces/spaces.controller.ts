import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { SpacesService } from './spaces.service';
import { SpaceEntity } from './entities/spaces.entity';
import { SpaceMemberEntity } from './entities/spaces-members.entity';

@ApiTags('Space Management')
@ApiBearerAuth()
@Controller('feature/spaces')
export class SpacesController {
  constructor(private readonly spacesService: SpacesService) {}

  /**
   * @description Create space
   * @descCN 创建空间
   * @param data - Space creation data
   * @returns Created space
   */
  @ApiOperation({ summary: 'Create space' })
  @ApiBody({ type: SpaceEntity })
  @Post()
  async create(@Body() data: Partial<SpaceEntity>) {
    try {
      return await this.spacesService.createSpace(data);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create space', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find all spaces owned by user
   * @descCN 查找某用户拥有的所有空间
   * @param ownerId - Owner ID
   * @returns Spaces list
   */
  @ApiOperation({ summary: 'Find spaces by owner' })
  @Get('owner/:ownerId')
  async findByOwner(@Param('ownerId') ownerId: string) {
    try {
      return await this.spacesService.findSpacesByOwner(+ownerId);
    } catch (error) {
      throw new HttpException('Failed to find spaces by owner', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update space
   * @descCN 更新空间
   * @param id - Space ID
   * @param data - Update data
   * @returns Updated space
   */
  @ApiOperation({ summary: 'Update space' })
  @ApiBody({ type: SpaceEntity })
  @Put(':id')
  async update(@Param('id') id: string, @Body() data: Partial<SpaceEntity>) {
    try {
      return await this.spacesService.updateSpace(+id, data);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update space', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Delete space
   * @descCN 删除空间
   * @param id - Space ID
   * @returns Delete result
   */
  @ApiOperation({ summary: 'Delete space' })
  @Delete(':id')
  async remove(@Param('id') id: string) {
    try {
      return await this.spacesService.deleteSpace(+id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to delete space', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find space by ID
   * @descCN 根据ID查找空间
   * @param id - Space ID
   * @returns Space data
   */
  @ApiOperation({ summary: 'Find space by ID' })
  @Get(':id')
  async findOne(@Param('id') id: string) {
    try {
      return await this.spacesService.findSpaceById(+id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to find space', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Add member
   * @descCN 添加成员
   * @param spaceId - Space ID
   * @param data - Member data
   * @returns Added member
   */
  @ApiOperation({ summary: 'Add member' })
  @ApiBody({ type: SpaceMemberEntity })
  @Post(':spaceId/member')
  async addMember(
    @Param('spaceId') spaceId: string,
    @Body() data: { userId: number; role?: number },
  ) {
    try {
      return await this.spacesService.addMember(+spaceId, data.userId, data.role);
    } catch (error) {
      throw new HttpException('Failed to add member', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get space members
   * @descCN 查询空间成员
   * @param spaceId - Space ID
   * @returns Members list
   */
  @ApiOperation({ summary: 'Get space members' })
  @Get(':spaceId/members')
  async getMembers(@Param('spaceId') spaceId: string) {
    try {
      return await this.spacesService.getMembers(+spaceId);
    } catch (error) {
      throw new HttpException('Failed to get space members', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Remove member
   * @descCN 移除成员
   * @param spaceId - Space ID
   * @param userId - User ID
   * @returns Remove result
   */
  @ApiOperation({ summary: 'Remove member' })
  @Delete(':spaceId/member/:userId')
  async removeMember(@Param('spaceId') spaceId: string, @Param('userId') userId: string) {
    try {
      return await this.spacesService.removeMember(+spaceId, +userId);
    } catch (error) {
      throw new HttpException('Failed to remove member', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get all spaces for user (via member table)
   * @descCN 查询用户所有空间（成员表）
   * @param userId - User ID
   * @returns Spaces list
   */
  @ApiOperation({ summary: 'Get user spaces' })
  @Get('user/:userId')
  async getUserSpaces(@Param('userId') userId: string) {
    try {
      return await this.spacesService.getUserSpaces(+userId);
    } catch (error) {
      throw new HttpException('Failed to get user spaces', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
