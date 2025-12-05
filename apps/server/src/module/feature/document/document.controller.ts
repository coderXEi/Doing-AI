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
  Patch,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentService } from './document.service';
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
} from './dto';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { RequirePermission } from 'src/common/decorators/require-premission.decorator';
import { v4 as uuidv4 } from 'uuid';
// entities imported here earlier are not explicitly used in controller

@ApiTags('文档管理')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('feature/document')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @ApiOperation({ summary: '文档 Graph' })
  @Get('graph')
  async graph() {
    return this.documentService.graph();
  }

  @ApiOperation({ summary: '文档-列表' })
  @ApiBody({ type: ListDocumentDto, required: true })
  @Get('/list')
  @RequirePermission('ability:notice:list')
  findAll(@Query() query: ListDocumentDto) {
    return this.documentService.findAll(query);
  }

  @ApiOperation({ summary: '获取已删除文档列表' })
  @Get('/trash')
  async findDeleted(@User() user: UserDto) {
    const userId = user?.user?.userId || user?.userId || user;
    return this.documentService.findDeletedDocuments(+userId);
  }

  @ApiOperation({ summary: '查找某用户的所有文档' })
  @Get()
  async findByOwner(@User() user: UserDto) {
    const userId = user?.user?.userId || user?.userId || user;
    return this.documentService.findAllByOwner(+userId);
  }

  @ApiOperation({ summary: '创建文档' })
  @ApiBody({ type: CreateDocumentDto })
  @Post()
  async create(@Body() data: CreateDocumentDto, @User() user: UserDto) {
    const ownerId = user?.user?.userId || user?.userId || user;
    const documentId = uuidv4();
    const payload: any = { ...data, ownerId, documentId };
    return this.documentService.createDocument(payload);
  }

  @ApiOperation({ summary: '发布文档（版本 +1）' })
  @ApiBody({ type: PublishDocumentDto })
  @Post('/publish')
  async publish(@Body() body: PublishDocumentDto) {
    return this.documentService.publishDocument(body.documentId);
  }

  @ApiOperation({ summary: '保存文档内容（自动保存）' })
  @ApiBody({ type: SaveDocumentContentDto })
  @Post('/content')
  async saveContent(@Body() body: SaveDocumentContentDto) {
    console.log('🚀 ~ log body ~:', body);
    return this.documentService.saveDocumentContent(body.documentId, body.jsonContent);
  }

  @ApiOperation({ summary: '恢复已删除的文档' })
  @ApiBody({ type: RestoreDocumentDto })
  @Patch('/restore')
  async restore(@Body() body: RestoreDocumentDto) {
    return this.documentService.restoreDocument(body.documentId);
  }

  @ApiOperation({ summary: '根据ID查找文档' })
  @Get(':documentId')
  async findOne(@Param('documentId') documentId: string) {
    return this.documentService.findDocumentById(documentId);
  }

  @ApiOperation({ summary: '更新文档' })
  @ApiBody({ type: UpdateDocumentDto })
  @Put()
  async update(@Body() updateDto: UpdateDocumentDto) {
    return this.documentService.updateDocument(updateDto.documentId, updateDto as any);
  }

  @ApiOperation({ summary: '软删除文档' })
  @ApiBody({ type: DeleteDocumentDto })
  @Delete()
  async remove(@Body() body: DeleteDocumentDto) {
    return this.documentService.deleteDocument(body.documentId);
  }

  @ApiOperation({ summary: '永久删除文档' })
  @ApiBody({ type: DeleteDocumentDto })
  @Delete('/permanent')
  async permanentRemove(@Body() body: DeleteDocumentDto) {
    return this.documentService.permanentDeleteDocument(body.documentId);
  }
}
