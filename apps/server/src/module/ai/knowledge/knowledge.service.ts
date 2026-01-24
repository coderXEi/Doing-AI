import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ResultData } from 'src/common/utils/result';
import { KnowledgeBaseEntity } from './entities/knowledge.entity';
import { KnowledgeBaseFileEntity, KnowledgeBaseFileStatus } from './entities/knowledge-file.entity';
import { DocumentEntity } from './entities/knowledge-content.entity';
import { ChunkEntity } from './entities/content-chunk.entity';
import { EmbeddingEntity } from './entities/embedding.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class KnowledgeService {
  constructor(
    @InjectRepository(KnowledgeBaseEntity)
    private readonly knowledgeRepo: Repository<KnowledgeBaseEntity>,
    @InjectRepository(KnowledgeBaseFileEntity)
    private readonly fileRepo: Repository<KnowledgeBaseFileEntity>,
    @InjectRepository(DocumentEntity)
    private readonly documentRepo: Repository<DocumentEntity>,
    @InjectRepository(ChunkEntity)
    private readonly chunkRepo: Repository<ChunkEntity>,
    @InjectRepository(EmbeddingEntity)
    private readonly embeddingRepo: Repository<EmbeddingEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * @description Resolve user ID
   * @descCN 解析用户ID
   * @param user - User object
   * @returns User ID string
   */
  private resolveUserId(user: any): string {
    const uid = user?.user?.userId || user?.userId || user;
    if (!uid) throw new BadRequestException('Missing userId');
    return String(uid);
  }

  /**
   * @description Create knowledge base
   * @descCN 创建知识库
   * @param dto - Knowledge base creation data
   * @param user - User object
   * @returns Created knowledge base
   */
  async createKnowledgeBase(dto: any, user: any) {
    const userId = this.resolveUserId(user);
    const entity = this.knowledgeRepo.create({
      id: uuidv4(),
      userId,
      name: dto.name,
      description: dto.description,
      visibility: dto.visibility ?? 'private',
    });
    const saved = await this.knowledgeRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get knowledge bases list
   * @descCN 获取知识库列表
   * @param query - Query parameters
   * @param user - User object
   * @returns Paginated knowledge bases list
   */
  async getKnowledgeBases(query: any, user: any) {
    const userId = this.resolveUserId(user);
    const safePage = Math.max(1, Number(query.page) || 1);
    const safePageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));

    const qb = this.knowledgeRepo
      .createQueryBuilder('k')
      .where('k.user_id = :userId', { userId })
      .orderBy('k.create_time', 'DESC')
      .skip((safePage - 1) * safePageSize)
      .take(safePageSize);

    const [items, total] = await qb.getManyAndCount();
    return ResultData.ok({ items, total, page: safePage, pageSize: safePageSize });
  }

  /**
   * @description Get single knowledge base
   * @descCN 获取单个知识库
   * @param id - Knowledge base ID
   * @param user - User object
   * @returns Knowledge base data
   */
  async getKnowledgeBase(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.knowledgeRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Knowledge base not found');
    return ResultData.ok(found);
  }

  /**
   * @description Update knowledge base
   * @descCN 更新知识库
   * @param id - Knowledge base ID
   * @param dto - Update data
   * @param user - User object
   * @returns Updated knowledge base
   */
  async updateKnowledgeBase(id: string, dto: any, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.knowledgeRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Knowledge base not found');

    await this.knowledgeRepo.update({ id, userId }, dto);
    const updated = await this.knowledgeRepo.findOne({ where: { id, userId } });
    return ResultData.ok(updated);
  }

  /**
   * @description Delete knowledge base
   * @descCN 删除知识库
   * @param id - Knowledge base ID
   * @param user - User object
   * @returns Success status
   */
  async deleteKnowledgeBase(id: string, user: any) {
    const userId = this.resolveUserId(user);
    const found = await this.knowledgeRepo.findOne({ where: { id, userId } });
    if (!found) throw new NotFoundException('Knowledge base not found');

    await this.knowledgeRepo.delete({ id, userId });
    return ResultData.ok({ success: true });
  }

  /**
   * @description Create knowledge file
   * @descCN 创建知识库文件
   * @param dto - File creation data
   * @param user - User object
   * @returns Created file
   */
  async createKnowledgeFile(dto: any, user: any) {
    const entity = this.fileRepo.create({
      knowledgeBaseId: dto.knowledgeBaseId,
      fileId: dto.fileId,
      status: KnowledgeBaseFileStatus.PENDING,
      metadata: dto.metadata,
    });
    const saved = await this.fileRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get knowledge files
   * @descCN 获取知识库文件列表
   * @param knowledgeBaseId - Knowledge base ID
   * @returns Files list
   */
  async getKnowledgeFiles(knowledgeBaseId: string) {
    const files = await this.fileRepo.find({
      where: { knowledgeBaseId },
      order: { createTime: 'DESC' },
    });
    return ResultData.ok(files);
  }

  /**
   * @description Create document
   * @descCN 创建文档
   * @param dto - Document creation data
   * @returns Created document
   */
  async createDocument(dto: any) {
    const entity = this.documentRepo.create({
      fileId: dto.fileId,
      title: dto.title,
      content: dto.content,
      metadata: dto.metadata,
      documentId: dto.documentId ?? uuidv4(),
    });
    const saved = await this.documentRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get documents
   * @descCN 获取文档列表
   * @param fileId - File ID
   * @returns Documents list
   */
  async getDocuments(fileId: string) {
    const documents = await this.documentRepo.find({
      where: { fileId },
      order: { createTime: 'DESC' },
    });
    return ResultData.ok(documents);
  }

  /**
   * @description Create chunk
   * @descCN 创建内容切片
   * @param dto - Chunk creation data
   * @returns Created chunk
   */
  async createChunk(dto: any) {
    const entity = this.chunkRepo.create({
      documentId: dto.documentId,
      chunkIndex: dto.chunkIndex,
      text: dto.text,
      tokenCount: dto.tokenCount,
      metadata: dto.metadata,
    });
    const saved = await this.chunkRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get chunks
   * @descCN 获取切片列表
   * @param documentId - Document ID
   * @returns Chunks list
   */
  async getChunks(documentId: string) {
    const chunks = await this.chunkRepo.find({
      where: { documentId },
      order: { chunkIndex: 'ASC' },
    });
    return ResultData.ok(chunks);
  }

  /**
   * @description Create embedding
   * @descCN 创建向量嵌入
   * @param dto - Embedding creation data
   * @returns Created embedding
   */
  async createEmbedding(dto: any) {
    const entity = this.embeddingRepo.create({
      chunkId: dto.chunkId,
      model: dto.model,
      provider: dto.provider,
      embeddingVector: dto.embeddingVector,
    });
    const saved = await this.embeddingRepo.save(entity);
    return ResultData.ok(saved);
  }

  /**
   * @description Get embeddings
   * @descCN 获取向量嵌入列表
   * @param chunkId - Chunk ID
   * @returns Embeddings list
   */
  async getEmbeddings(chunkId: string) {
    const embeddings = await this.embeddingRepo.find({
      where: { chunkId },
      order: { createTime: 'DESC' },
    });
    return ResultData.ok(embeddings);
  }
}
