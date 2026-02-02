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
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentService, DocumentPermission } from './document.service';
import {
  CreateDocumentDto,
  ListDocumentDto,
  UpdateDocumentDto,
  PublishDocumentDto,
  RestoreDocumentDto,
  SaveDocumentContentDto,
} from './dto';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { JwtAuthGuard } from 'src/common/guards/auth.guard';
import { RequirePermission } from 'src/common/decorators/require-premission.decorator';

@ApiTags('Document Management')
@ApiBearerAuth()
@Controller('feature/document')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  /**
   * @description Get document graph
   * @descCN 获取文档图谱
   * @returns Document graph data
   */
  @ApiOperation({ summary: 'Get document graph' })
  @Get('graph')
  async graph() {
    // try {
    //   return await this.documentService.graph();
    // } catch (error) {
    //   throw new HttpException('Failed to get document graph', HttpStatus.INTERNAL_SERVER_ERROR);
    // }
  }

  /**
   * @description Get document list
   * @descCN 获取文档列表
   * @param query - Query parameters
   * @returns Paginated documents list
   */
  @ApiOperation({ summary: 'Get document list' })
  @ApiBody({ type: ListDocumentDto, required: true })
  @Get('/list')
  @RequirePermission('ability:notice:list')
  async findAll(@Query() query: ListDocumentDto) {
    console.log('🚀 ~ log query ~:', query);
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
  @ApiOperation({ summary: 'Get deleted documents list' })
  @Get('/trash')
  async findDeleted(@User() user: UserDto) {
    try {
      const userId = (user?.user?.id || user?.userId || user) as string;
      return await this.documentService.findDeletedDocuments(userId);
    } catch (error) {
      throw new HttpException('Failed to get deleted documents', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get pinned documents
   * @descCN 获取置顶文档列表
   * @param user - User object
   * @returns Pinned documents list
   */
  @ApiOperation({ summary: 'Get pinned documents' })
  @Get('/pinned')
  async findPinned(@User() user: UserDto) {
    try {
      const userId = user?.user?.id || user?.userId;
      return await this.documentService.findPinnedByOwner(userId);
    } catch (error) {
      throw new HttpException('Failed to get pinned documents', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find all documents by owner
   * @descCN 查找某用户的所有文档
   * @param user - User object
   * @returns Documents list
   */
  @ApiOperation({ summary: 'Find documents by owner' })
  @Get()
  async findByOwner(@User() user: UserDto) {
    try {
      const userId = (user?.user?.id || user?.userId || user) as string;
      return await this.documentService.findAllByOwner(userId);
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
  @ApiOperation({ summary: 'Create document' })
  @ApiBody({ type: CreateDocumentDto })
  @Post()
  async create(@Body() data: CreateDocumentDto, @User() user: UserDto) {
    try {
      const userId = user?.user?.id || user?.userId || user;
      const payload: any = { ...data, userId };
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
  @ApiOperation({ summary: 'Publish document' })
  @ApiBody({ type: PublishDocumentDto })
  @Post('/publish')
  async publish(@Body() body: PublishDocumentDto) {
    try {
      return await this.documentService.publishDocument(body.id);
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
  @ApiOperation({ summary: 'Save document content' })
  @ApiBody({ type: SaveDocumentContentDto })
  @Post('/content')
  async saveContent(@Body() body: SaveDocumentContentDto) {
    try {
      console.log('🚀 ~ log body ~:', body);
      return await this.documentService.saveDocumentContent(body.id, body.jsonContent);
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
  @ApiOperation({ summary: 'Restore deleted document' })
  @ApiBody({ type: RestoreDocumentDto })
  @Put('/restore')
  async restore(@Body() body: RestoreDocumentDto) {
    try {
      return await this.documentService.restoreDocument(body.id);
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
   * @param body - Update data (including id)
   * @returns Updated document
   */
  @ApiOperation({ summary: 'Update document' })
  @ApiBody({ type: UpdateDocumentDto })
  @Put()
  async updateDocument(@Body() body: UpdateDocumentDto) {
    try {
      return await this.documentService.updateDocument(body.id, body);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Find document by ID
   * @descCN 根据ID查找文档
   * @param documentId - Document ID
   * @param user - Current user
   * @returns Document data
   */
  @ApiOperation({ summary: 'Find document by ID' })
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
  @ApiOperation({ summary: 'Update document' })
  @ApiBody({ type: UpdateDocumentDto })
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
  @ApiOperation({ summary: 'Delete document' })
  @Delete(':documentId')
  async remove(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.id || user?.userId;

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
  @ApiOperation({ summary: 'Permanent delete document' })
  @Delete(':documentId/permanent')
  async permanentDelete(@Param('documentId') documentId: string, @User() user: UserDto) {
    try {
      const userId = user?.user?.id || user?.userId;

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
