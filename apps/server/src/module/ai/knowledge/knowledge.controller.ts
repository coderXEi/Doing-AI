import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { KnowledgeService } from './knowledge.service';
import { User, UserDto, NotRequireAuth } from 'src/module/system/user/user.decorator';

@ApiTags('AI Knowledge')
@Controller('ai/knowledge')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  /**
   * @description Create knowledge base
   * @descCN 创建知识库
   * @param body - Knowledge base creation data
   * @param user - User object
   * @returns Created knowledge base
   */
  @ApiOperation({ summary: 'Create knowledge base' })
  @ApiBody({})
  @Post()
  async createKnowledgeBase(@Body() body: any, @User() user: UserDto) {
    try {
      return await this.knowledgeService.createKnowledgeBase(body, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create knowledge base', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get knowledge bases list
   * @descCN 获取知识库列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated knowledge bases list
   */
  @ApiOperation({ summary: 'Get knowledge bases list' })
  @Get()
  async getKnowledgeBases(@Query() query: any, @User() user: UserDto) {
    try {
      return await this.knowledgeService.getKnowledgeBases(query, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to get knowledge bases', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get single knowledge base
   * @descCN 获取单个知识库
   * @param id - Knowledge base ID
   * @param user - User object
   * @returns Knowledge base data
   */
  @ApiOperation({ summary: 'Get knowledge base' })
  @Get(':id')
  async getKnowledgeBase(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.knowledgeService.getKnowledgeBase(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to get knowledge base', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Update knowledge base
   * @descCN 更新知识库
   * @param id - Knowledge base ID
   * @param body - Update data
   * @param user - User object
   * @returns Updated knowledge base
   */
  @ApiOperation({ summary: 'Update knowledge base' })
  @Put(':id')
  async updateKnowledgeBase(@Param('id') id: string, @Body() body: any, @User() user: UserDto) {
    try {
      return await this.knowledgeService.updateKnowledgeBase(id, body, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to update knowledge base', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Delete knowledge base
   * @descCN 删除知识库
   * @param id - Knowledge base ID
   * @param user - User object
   * @returns Success status
   */
  @ApiOperation({ summary: 'Delete knowledge base' })
  @Delete(':id')
  async deleteKnowledgeBase(@Param('id') id: string, @User() user: UserDto) {
    try {
      return await this.knowledgeService.deleteKnowledgeBase(id, user);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new HttpException('Failed to delete knowledge base', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Create knowledge file
   * @descCN 创建知识库文件
   * @param body - File creation data
   * @param user - User object
   * @returns Created file
   */
  @ApiOperation({ summary: 'Create knowledge file' })
  @ApiBody({})
  @Post('files')
  async createKnowledgeFile(@Body() body: any, @User() user: UserDto) {
    try {
      return await this.knowledgeService.createKnowledgeFile(body, user);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new HttpException('Failed to create knowledge file', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get knowledge files
   * @descCN 获取知识库文件列表
   * @param knowledgeBaseId - Knowledge base ID
   * @returns Files list
   */
  @ApiOperation({ summary: 'Get knowledge files' })
  @Get('files/:knowledgeBaseId')
  async getKnowledgeFiles(@Param('knowledgeBaseId') knowledgeBaseId: string) {
    try {
      return await this.knowledgeService.getKnowledgeFiles(knowledgeBaseId);
    } catch (error) {
      throw new HttpException('Failed to get knowledge files', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Create document
   * @descCN 创建文档
   * @param body - Document creation data
   * @returns Created document
   */
  @ApiOperation({ summary: 'Create document' })
  @ApiBody({})
  @Post('documents')
  async createDocument(@Body() body: any) {
    try {
      return await this.knowledgeService.createDocument(body);
    } catch (error) {
      throw new HttpException('Failed to create document', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get documents
   * @descCN 获取文档列表
   * @param fileId - File ID
   * @returns Documents list
   */
  @ApiOperation({ summary: 'Get documents' })
  @Get('documents/:fileId')
  async getDocuments(@Param('fileId') fileId: string) {
    try {
      return await this.knowledgeService.getDocuments(fileId);
    } catch (error) {
      throw new HttpException('Failed to get documents', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Create chunk
   * @descCN 创建内容切片
   * @param body - Chunk creation data
   * @returns Created chunk
   */
  @ApiOperation({ summary: 'Create chunk' })
  @ApiBody({})
  @Post('chunks')
  async createChunk(@Body() body: any) {
    try {
      return await this.knowledgeService.createChunk(body);
    } catch (error) {
      throw new HttpException('Failed to create chunk', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get chunks
   * @descCN 获取切片列表
   * @param documentId - Document ID
   * @returns Chunks list
   */
  @ApiOperation({ summary: 'Get chunks' })
  @Get('chunks/:documentId')
  async getChunks(@Param('documentId') documentId: number) {
    try {
      return await this.knowledgeService.getChunks(documentId);
    } catch (error) {
      throw new HttpException('Failed to get chunks', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Create embedding
   * @descCN 创建向量嵌入
   * @param body - Embedding creation data
   * @returns Created embedding
   */
  @ApiOperation({ summary: 'Create embedding' })
  @ApiBody({})
  @Post('embeddings')
  async createEmbedding(@Body() body: any) {
    try {
      return await this.knowledgeService.createEmbedding(body);
    } catch (error) {
      throw new HttpException('Failed to create embedding', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Get embeddings
   * @descCN 获取向量嵌入列表
   * @param chunkId - Chunk ID
   * @returns Embeddings list
   */
  @ApiOperation({ summary: 'Get embeddings' })
  @Get('embeddings/:chunkId')
  async getEmbeddings(@Param('chunkId') chunkId: number) {
    try {
      return await this.knowledgeService.getEmbeddings(chunkId);
    } catch (error) {
      throw new HttpException('Failed to get embeddings', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
//   async deleteCollection(@Param('id', ParseIntPipe) id: number) {
//     const userId = 'temp-user-id';
//     await this.knowledgeService.deleteCollection(id, userId);
//   }

//   @Get('collections/:id/stats')
//   async getCollectionStats(@Param('id', ParseIntPipe) id: number) {
//     return this.knowledgeService.getCollectionStats(id);
//   }

//   // ============== Chunk Endpoints ==============

//   @Post('chunks')
//   async createChunk(@Body() dto: CreateChunkDto) {
//     return this.knowledgeService.createChunk(dto);
//   }

//   @Post('chunks/batch')
//   async batchCreateChunks(@Body() dto: BatchCreateChunksDto) {
//     const count = await this.knowledgeService.batchCreateChunks(dto);
//     return { inserted: count };
//   }

//   @Get('chunks')
//   async getChunksByCollection(@Query('collectionId', ParseIntPipe) collectionId: number) {
//     return this.knowledgeService.findChunksByCollection(collectionId);
//   }

//   @Delete('chunks')
//   @HttpCode(HttpStatus.NO_CONTENT)
//   async deleteChunksByCollection(@Query('collectionId', ParseIntPipe) collectionId: number) {
//     await this.knowledgeService.deleteChunksByCollection(collectionId);
//   }

//   // ============== Vector Search Endpoint ==============

//   @Post('search')
//   async vectorSearch(@Body() dto: VectorSearchDto) {
//     return this.knowledgeService.vectorSearch(dto);
//   }
// }
