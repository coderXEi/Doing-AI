import { BadRequestException, NotFoundException } from '@nestjs/common';
import { KnowledgeBaseFileStatus } from './entities/knowledge-file.entity';
import { KnowledgeService } from './knowledge.service';

function createQueryBuilderMock() {
  return {
    where: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'kb-1' }], 1]),
  } as any;
}

describe('knowledgeService (AI knowledge base CRUD)', () => {
  let knowledgeRepo: any;
  let fileRepo: any;
  let documentRepo: any;
  let chunkRepo: any;
  let embeddingRepo: any;
  let service: KnowledgeService;

  beforeEach(() => {
    const repo = () => ({
      create: jest.fn((input: any) => ({ ...input })),
      save: jest.fn(async (entity: any) => entity),
      findOne: jest.fn(),
      find: jest.fn(),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: jest.fn(),
    });
    knowledgeRepo = repo();
    fileRepo = repo();
    documentRepo = repo();
    chunkRepo = repo();
    embeddingRepo = repo();

    service = new KnowledgeService(
      knowledgeRepo,
      fileRepo,
      documentRepo,
      chunkRepo,
      embeddingRepo,
      {} as any,
    );
  });

  it('creates a private knowledge base scoped to the user', async () => {
    const result = await service.createKnowledgeBase(
      { name: 'Product docs', description: 'Internal docs' },
      { user: { userId: 'user-1' } },
    );

    expect(knowledgeRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        name: 'Product docs',
        description: 'Internal docs',
        visibility: 'private',
        id: expect.any(String),
      }),
    );
    expect(result.data).toMatchObject({ userId: 'user-1', name: 'Product docs' });
  });

  it('rejects knowledge base creation without a user id', async () => {
    await expect(
      service.createKnowledgeBase({ name: 'Docs' }, undefined as any),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(knowledgeRepo.save).not.toHaveBeenCalled();
  });

  it('lists knowledge bases with pagination clamped per user', async () => {
    const qb = createQueryBuilderMock();
    knowledgeRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.getKnowledgeBases(
      { page: 0, pageSize: 500 },
      { user: { userId: 'user-1' } },
    );

    expect(qb.where).toHaveBeenCalledWith('k.user_id = :userId', { userId: 'user-1' });
    expect(qb.orderBy).toHaveBeenCalledWith('k.create_time', 'DESC');
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(100);
    expect(result.data).toMatchObject({
      items: [{ id: 'kb-1' }],
      total: 1,
      page: 1,
      pageSize: 100,
    });
  });

  it('enforces ownership when reading and deleting a knowledge base', async () => {
    knowledgeRepo.findOne.mockResolvedValueOnce({ id: 'kb-1', userId: 'user-1' });
    const found = await service.getKnowledgeBase('kb-1', { user: { userId: 'user-1' } });
    expect(found.data).toMatchObject({ id: 'kb-1' });
    expect(knowledgeRepo.findOne).toHaveBeenCalledWith({
      where: { id: 'kb-1', userId: 'user-1' },
    });

    knowledgeRepo.findOne.mockResolvedValueOnce(null);
    await expect(
      service.getKnowledgeBase('kb-2', { user: { userId: 'user-1' } }),
    ).rejects.toBeInstanceOf(NotFoundException);

    knowledgeRepo.findOne.mockResolvedValueOnce({ id: 'kb-1', userId: 'user-1' });
    const deleted = await service.deleteKnowledgeBase('kb-1', { user: { userId: 'user-1' } });
    expect(knowledgeRepo.delete).toHaveBeenCalledWith({ id: 'kb-1', userId: 'user-1' });
    expect(deleted.data).toEqual({ success: true });
  });

  it('creates knowledge files as pending and lists them newest first', async () => {
    const created = await service.createKnowledgeFile(
      {
        knowledgeBaseId: 'kb-1',
        fileId: 'file-1',
        metadata: { source: 'upload' },
      },
      { userId: 'user-1' },
    );

    expect(fileRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        knowledgeBaseId: 'kb-1',
        fileId: 'file-1',
        status: KnowledgeBaseFileStatus.PENDING,
        metadata: { source: 'upload' },
      }),
    );
    expect(created.data).toMatchObject({ knowledgeBaseId: 'kb-1', fileId: 'file-1' });

    fileRepo.find.mockResolvedValue([{ id: 'knowledge-file-1' }]);
    const files = await service.getKnowledgeFiles('kb-1');
    expect(fileRepo.find).toHaveBeenCalledWith({
      where: { knowledgeBaseId: 'kb-1' },
      order: { createTime: 'DESC' },
    });
    expect(files.data).toEqual([{ id: 'knowledge-file-1' }]);
  });

  it('creates parsed documents with a generated document id and lists them newest first', async () => {
    const created = await service.createDocument({
      fileId: 'file-1',
      title: 'Parsed title',
      content: 'Parsed content',
    });

    expect(documentRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        fileId: 'file-1',
        title: 'Parsed title',
        content: 'Parsed content',
        documentId: expect.any(String),
      }),
    );
    expect(created.data.documentId).toEqual(expect.any(String));

    documentRepo.find.mockResolvedValue([{ id: 'doc-1' }]);
    await service.getDocuments('file-1');
    expect(documentRepo.find).toHaveBeenCalledWith({
      where: { fileId: 'file-1' },
      order: { createTime: 'DESC' },
    });
  });

  it('creates chunks and embeddings and reads chunks in index order', async () => {
    await service.createChunk({
      documentId: 'doc-1',
      chunkIndex: 2,
      text: 'chunk text',
      tokenCount: 2,
      metadata: { page: 1 },
    });
    expect(chunkRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        documentId: 'doc-1',
        chunkIndex: 2,
        text: 'chunk text',
        tokenCount: 2,
      }),
    );

    chunkRepo.find.mockResolvedValue([{ id: 'chunk-1' }]);
    await service.getChunks('doc-1');
    expect(chunkRepo.find).toHaveBeenCalledWith({
      where: { documentId: 'doc-1' },
      order: { chunkIndex: 'ASC' },
    });

    await service.createEmbedding({
      chunkId: 'chunk-1',
      model: 'text-embedding-3-small',
      provider: 'openai',
      embeddingVector: '[0.1,0.2]',
    });
    expect(embeddingRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        chunkId: 'chunk-1',
        model: 'text-embedding-3-small',
        provider: 'openai',
        embeddingVector: '[0.1,0.2]',
      }),
    );
  });
});
