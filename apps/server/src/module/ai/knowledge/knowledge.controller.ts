// import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, HttpCode, HttpStatus } from '@nestjs/common';
// import { KnowledgeService } from './knowledge.service';
// import {
//   CreateCollectionDto,
//   UpdateCollectionDto,
//   CreateChunkDto,
//   BatchCreateChunksDto,
//   VectorSearchDto,
// } from './dto';

// @Controller('ai/knowledge')
// export class KnowledgeController {
//   constructor(private readonly knowledgeService: KnowledgeService) {}

//   // ============== Collection Endpoints ==============

//   @Post('collections')
//   async createCollection(@Body() dto: CreateCollectionDto) {
//     // TODO: 从请求上下文获取 userId
//     const userId = 'temp-user-id';
//     return this.knowledgeService.createCollection(userId, dto);
//   }

//   @Get('collections')
//   async getCollections() {
//     const userId = 'temp-user-id';
//     return this.knowledgeService.findCollectionsByUser(userId);
//   }

//   @Get('collections/:id')
//   async getCollection(@Param('id', ParseIntPipe) id: number) {
//     const userId = 'temp-user-id';
//     return this.knowledgeService.findCollectionById(id, userId);
//   }

//   @Put('collections/:id')
//   async updateCollection(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCollectionDto) {
//     const userId = 'temp-user-id';
//     return this.knowledgeService.updateCollection(id, userId, dto);
//   }

//   @Delete('collections/:id')
//   @HttpCode(HttpStatus.NO_CONTENT)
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
