import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiBearerAuth,
  ApiParam,
  ApiResponse,
  ApiContinueResponse,
} from '@nestjs/swagger';
import { DocumentService, DocumentPermission } from './document.service';
import {
  DocumentShareService,
  ShareConfigDto,
  CollaboratorDto,
  VerifyAccessDto,
} from './document-share.service';
import {
  CreateDocumentDto,
  ListDocumentDto,
  UpdateDocumentDto,
  DeleteDocumentDto,
  CreateDocumentBlockDto,
  UpdateDocumentBlockDto,
  DeleteDocumentBlockDto,
  PublishDocumentDto,
  RestoreDocumentDto,
  SaveDocumentContentDto,
  ShareConfigDto as ShareConfigDtoExport,
  CollaboratorDto as CollaboratorDtoExport,
  VerifyAccessDto as VerifyAccessDtoExport,
} from './dto';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { RequirePermission } from 'src/common/decorators/require-premission.decorator';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('Document Management')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('feature/document')
export class DocumentController {
  constructor(
    private readonly documentService: DocumentService,
    private readonly shareService: DocumentShareService,
  ) {}

  /**
   * @description Get document graph
   * @descCN 获取文档图谱
   * @returns Document graph data
   */
  // @ApiOperation({ summary: 'Get document graph', description: '获取文档图谱数据，展示文档之间的关系' })
  // @ApiResponse({
  //   status: 200,
  //   description: '获取成功',
  //   schema: {
  //     example: {
  //       code: 200,
  //       data: {
  //         nodes: [
  //           {
  //             id: 'uuid-string',
  //             label: '文档标题',
  //             type: 'document',
  //             status: 'published'
  //           }
  //         ],
  //         edges: [
  //           {
  //             source: 'uuid-string-1',
  //             target: 'uuid-string-2',
  //             label: '引用'
  //           }
  //         ]
  //       }
  //     }
  //   }
  // })
  // @ApiResponse({ status: 500, description: '服务器内部错误' })
  // @Get('graph')
  // async graph() {
  //   try {
  //     return await this.documentService.graph();
  //   } catch (error) {
  //     throw new HttpException('Failed to get document graph', HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  /**
   * @description Get document list
   * @descCN 获取文档列表
   * @param query - Query parameters
   * @returns Paginated documents list
   */
  @ApiOperation({ summary: 'Get document list', description: '获取文档列表，支持分页和筛选' })
  @ApiBody({ type: ListDocumentDto, required: true })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: {
          list: [
            {
              documentId: 'uuid-string',
              title: '文档标题',
              description: '文档描述',
              ownerId: 1,
              status: 'published',
              version: 1,
              createdAt: '2026-01-16T00:00:00.000Z',
              updatedAt: '2026-01-16T00:00:00.000Z',
            },
          ],
          total: 10,
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限访问' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Get('/list')
  @RequirePermission('ability:notice:list')
  async findAll(@Query() query: ListDocumentDto) {
    try {
      return await this.documentService.findAll(query);
    } catch (error) {
      throw new HttpException('Failed to get document list', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get deleted documents list
   * @descCN 获取已删除文档列表
   * @param user - User object
   * @returns Deleted documents list
   */
  @ApiOperation({
    summary: 'Get deleted documents list',
    description: '获取当前用户的已删除文档列表',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: [
          {
            documentId: 'uuid-string',
            title: '已删除的文档',
            description: '文档描述',
            ownerId: 1,
            status: 'deleted',
            version: 1,
            deletedAt: '2026-01-16T00:00:00.000Z',
            createdAt: '2026-01-15T00:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Get('/trash')
  async findDeleted(@User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId || user;
      return await this.documentService.findDeletedDocuments(+userId);
    } catch (error) {
      throw new HttpException('Failed to get deleted documents', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find all documents by owner
   * @descCN 查找某用户的所有文档
   * @param user - User object
   * @returns Documents list
   */
  @ApiOperation({ summary: 'Find documents by owner', description: '查找当前用户的所有文档' })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: [
          {
            documentId: 'uuid-string',
            title: '我的文档',
            description: '文档描述',
            ownerId: 1,
            status: 'published',
            version: 1,
            createdAt: '2026-01-16T00:00:00.000Z',
            updatedAt: '2026-01-16T00:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Get()
  async findByOwner(@User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId || user;
      return await this.documentService.findAllByOwner(+userId);
    } catch (error) {
      throw new HttpException('Failed to get documents by owner', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Create document
   * @descCN 创建文档
   * @param data - Document creation data
   * @param user - User object
   * @returns Created document
   */
  @ApiOperation({ summary: 'Create document', description: '创建新文档' })
  @ApiBody({ type: CreateDocumentDto })
  @ApiResponse({
    status: 200,
    description: '创建成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          title: '新文档',
          description: '文档描述',
          ownerId: 1,
          status: 'draft',
          version: 1,
          createdAt: '2026-01-16T00:00:00.000Z',
          updatedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Post()
  async create(@Body() data: CreateDocumentDto, @User() user: UserDto) {
    try {
      const ownerId = user?.user?.userId || user?.userId || user;
      const documentId = uuidv4();
      const payload: any = { ...data, ownerId, documentId };
      return await this.documentService.createDocument(payload);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Publish document (version +1)
   * @descCN 发布文档（版本 +1）
   * @param body - Publish request data
   * @returns Publish result
   */
  @ApiOperation({ summary: 'Publish document', description: '发布文档，版本号自动+1' })
  @ApiBody({ type: PublishDocumentDto })
  @ApiResponse({
    status: 200,
    description: '发布成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          version: 2,
          status: 'published',
          publishedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Post('/publish')
  async publish(@Body() body: PublishDocumentDto) {
    try {
      return await this.documentService.publishDocument(body.documentId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to publish document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Save document content (auto-save)
   * @descCN 保存文档内容（自动保存）
   * @param body - Save content request data
   * @returns Save result
   */
  @ApiOperation({ summary: 'Save document content', description: '保存文档内容，支持自动保存' })
  @ApiBody({ type: SaveDocumentContentDto })
  @ApiResponse({
    status: 200,
    description: '保存成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          savedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Post('/content')
  async saveContent(@Body() body: SaveDocumentContentDto) {
    try {
      console.log('🚀 ~ log body ~:', body);
      return await this.documentService.saveDocumentContent(body.documentId, body.jsonContent);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to save document content', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Restore deleted document
   * @descCN 恢复已删除的文档
   * @param body - Restore request data
   * @returns Restore result
   */
  @ApiOperation({ summary: 'Restore deleted document', description: '从回收站恢复已删除的文档' })
  @ApiBody({ type: RestoreDocumentDto })
  @ApiResponse({
    status: 200,
    description: '恢复成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          status: 'draft',
          restoredAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Put('/restore')
  async restore(@Body() body: RestoreDocumentDto) {
    try {
      return await this.documentService.restoreDocument(body.documentId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to restore document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update document
   * @descCN 更新文档
   * @param body - Update data (including documentId)
   * @returns Updated document
   */
  @ApiOperation({ summary: 'Update document', description: '更新文档信息' })
  @ApiBody({ type: UpdateDocumentDto })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          title: '更新后的标题',
          description: '更新后的描述',
          status: 'published',
          version: 1,
          updatedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Put()
  async updateDocument(@Body() body: UpdateDocumentDto) {
    try {
      return await this.documentService.updateDocument(body.documentId, body);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Set document share configuration
   * @descCN 设置文档分享配置
   * @param documentId - Document ID
   * @param config - Share configuration
   * @param user - Current user
   * @returns Share configuration result
   */
  @ApiOperation({
    summary: 'Set document share configuration',
    description: '设置文档分享配置，仅文档所有者可操作',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiBody({
    type: ShareConfigDtoExport,
    description: '分享配置信息',
    examples: {
      public: {
        summary: '公开访问',
        value: {
          shareType: 'public_all',
        },
      },
      password: {
        summary: '密码保护',
        value: {
          shareType: 'password_all',
          password: 'mypassword123',
          expiresAt: '2026-12-31T23:59:59Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '设置成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          shareType: 'public_all',
          expiresAt: null,
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @Post(':documentId/share')
  async setShareConfig(
    @Param('documentId') documentId: string,
    @Body() config: ShareConfigDto,
    @User() user: UserDto,
  ) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.setShareConfig(documentId, userId, config);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new HttpException(
        'Failed to set share configuration',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Get document share configuration
   * @descCN 获取文档分享配置
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Share configuration
   */
  @ApiOperation({
    summary: 'Get document share configuration',
    description: '获取文档分享配置，仅文档所有者可查看',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          shareType: 'private',
          hasPassword: false,
          expiresAt: null,
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @Get(':documentId/share')
  async getShareConfig(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.getShareConfig(documentId, userId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException(
        'Failed to get share configuration',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Verify document access with password
   * @descCN 验证文档访问权限（密码）
   * @param documentId - Document ID
   * @param verifyDto - Verification data (password)
   * @param user - Current user
   * @returns Access verification result
   */
  @ApiOperation({
    summary: 'Verify document access',
    description: '验证用户对文档的访问权限，支持密码验证',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiBody({
    type: VerifyAccessDtoExport,
    description: '访问验证信息',
    examples: {
      withPassword: {
        summary: '带密码验证',
        value: {
          password: 'mypassword123',
        },
      },
      withoutPassword: {
        summary: '无密码验证',
        value: {},
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '验证成功',
    schema: {
      example: {
        code: 200,
        data: {
          hasAccess: true,
          reason: 'owner',
          permission: 'manage',
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无访问权限或密码错误' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @Post(':documentId/verify-access')
  async verifyAccess(
    @Param('documentId') documentId: string,
    @Body() verifyDto: VerifyAccessDto,
    @User() user: UserDto,
  ) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.verifyAccess(documentId, userId, verifyDto);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new HttpException('Failed to verify access', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Add collaborator to document
   * @descCN 添加文档协作者
   * @param documentId - Document ID
   * @param collaboratorDto - Collaborator data
   * @param user - Current user
   * @returns Added collaborator
   */
  @ApiOperation({
    summary: 'Add document collaborator',
    description: '添加文档协作者，仅文档所有者可操作',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiBody({
    type: CollaboratorDtoExport,
    description: '协作者信息',
    examples: {
      viewer: {
        summary: '添加查看者',
        value: {
          userId: 123,
          permission: 'view',
        },
      },
      editor: {
        summary: '添加编辑者',
        value: {
          userId: 456,
          permission: 'edit',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '添加成功',
    schema: {
      example: {
        code: 200,
        data: {
          id: 1,
          documentId: 'uuid-string',
          userId: 123,
          permission: 'edit',
          invitedBy: 456,
          createTime: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @Post(':documentId/collaborators')
  async addCollaborator(
    @Param('documentId') documentId: string,
    @Body() collaboratorDto: CollaboratorDto,
    @User() user: UserDto,
  ) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.addCollaborator(documentId, userId, collaboratorDto);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to add collaborator', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get document collaborators
   * @descCN 获取文档协作者列表
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Collaborators list
   */
  @ApiOperation({
    summary: 'Get document collaborators',
    description: '获取文档协作者列表，仅文档所有者可查看',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: [
          {
            id: 1,
            documentId: 'uuid-string',
            userId: 123,
            permission: 'edit',
            invitedBy: 456,
            createTime: '2026-01-16T00:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @Get(':documentId/collaborators')
  async getCollaborators(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.getCollaborators(documentId, userId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to get collaborators', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Remove collaborator from document
   * @descCN 移除文档协作者
   * @param documentId - Document ID
   * @param collaboratorUserId - Collaborator user ID
   * @param user - Current user
   * @returns Remove result
   */
  @ApiOperation({
    summary: 'Remove document collaborator',
    description: '移除文档协作者，仅文档所有者可操作',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiParam({
    name: 'userId',
    description: '要移除的协作者用户ID',
    type: 'integer',
  })
  @ApiResponse({
    status: 200,
    description: '移除成功',
    schema: {
      example: {
        code: 200,
        data: {
          removed: true,
        },
      },
    },
  })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档或协作者不存在' })
  @Delete(':documentId/collaborators/:userId')
  async removeCollaborator(
    @Param('documentId') documentId: string,
    @Param('userId') collaboratorUserId: string,
    @User() user: UserDto,
  ) {
    try {
      const userId = user?.user?.userId || user?.userId;
      return await this.shareService.removeCollaborator(documentId, userId, +collaboratorUserId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to remove collaborator', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find document by ID
   * @descCN 根据ID查找文档
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Document data
   */
  @ApiOperation({ summary: 'Find document by ID', description: '根据文档ID获取文档详细信息' })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: '获取成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          title: '文档标题',
          description: '文档描述',
          ownerId: 1,
          status: 'published',
          version: 1,
          createdAt: '2026-01-16T00:00:00.000Z',
          updatedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 403, description: '无权限访问' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Get(':documentId')
  async findOne(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      // const userId = user?.user?.userId || user?.userId;

      // // 验证用户对文档的查看权限
      // await this.documentService.validateDocumentPermission(
      //   documentId,
      //   userId,
      //   DocumentPermission.VIEW,
      // );

      return await this.documentService.findDocumentById(documentId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to find document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update document
   * @descCN 更新文档
   * @param documentId - Document ID
   * @param body - Update data
   * @param user - Current user
   * @returns Updated document
   */
  @ApiOperation({ summary: 'Update document', description: '根据文档ID更新文档信息' })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiBody({ type: UpdateDocumentDto })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          title: '更新后的标题',
          description: '更新后的描述',
          status: 'published',
          version: 1,
          updatedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Put(':documentId')
  async update(
    @Param('documentId') documentId: string,
    @Body() body: UpdateDocumentDto,
    @User() user: UserDto,
  ) {
    try {
      // const userId = user?.user?.userId || user?.userId;

      // // 验证用户对文档的编辑权限
      // await this.documentService.validateDocumentPermission(
      //   documentId,
      //   userId,
      //   DocumentPermission.EDIT,
      // );

      return await this.documentService.updateDocument(documentId, body);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to update document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Delete document
   * @descCN 删除文档
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Delete result
   */
  @ApiOperation({ summary: 'Delete document', description: '删除文档（软删除，移至回收站）' })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: '删除成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          deleted: true,
          deletedAt: '2026-01-16T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Delete(':documentId')
  async remove(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId;

      // 验证用户对文档的管理权限（删除需要管理权限）
      await this.documentService.validateDocumentPermission(
        documentId,
        userId,
        DocumentPermission.MANAGE,
      );

      return await this.documentService.deleteDocument(documentId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException('Failed to delete document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Permanent delete document
   * @descCN 永久删除文档
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Delete result
   */
  @ApiOperation({
    summary: 'Permanent delete document',
    description: '永久删除文档（从回收站彻底删除）',
  })
  @ApiParam({
    name: 'documentId',
    description: '文档ID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: '永久删除成功',
    schema: {
      example: {
        code: 200,
        data: {
          documentId: 'uuid-string',
          permanentlyDeleted: true,
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权' })
  @ApiResponse({ status: 403, description: '无权限操作' })
  @ApiResponse({ status: 404, description: '文档不存在' })
  @ApiResponse({ status: 500, description: '服务器内部错误' })
  @Delete(':documentId/permanent')
  async permanentDelete(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.userId || user?.userId;

      // 验证用户对文档的管理权限（永久删除需要管理权限）
      await this.documentService.validateDocumentPermission(
        documentId,
        userId,
        DocumentPermission.MANAGE,
      );

      return await this.documentService.permanentDeleteDocument(documentId);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new HttpException(
        'Failed to permanently delete document',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
