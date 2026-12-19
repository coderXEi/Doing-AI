import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CHAT_SOURCE } from './entities/chat.entity';
import { ChatService } from './chat.service';

function createQueryBuilderMock() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'chat-1' }], 1]),
  } as any;
}

describe('chatService (AI chat agent configuration)', () => {
  let chatRepo: any;
  let sessionRepo: any;
  let messageRepo: any;
  let service: ChatService;

  beforeEach(() => {
    chatRepo = {
      save: jest.fn(async (entity: any) => ({ id: 'chat-1', ...entity })),
      findOne: jest.fn(),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
      createQueryBuilder: jest.fn(),
    };
    sessionRepo = {};
    messageRepo = {};
    service = new ChatService(chatRepo, sessionRepo, messageRepo);
  });

  it('creates a chat agent with the user id and a default casual config', async () => {
    const result = await service.createChat(
      { title: 'Assistant', description: 'Helpful chat', config: { systemPrompt: 'Be concise' } },
      { user: { userId: 'user-1' } },
    );

    expect(chatRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        title: 'Assistant',
        description: 'Helpful chat',
        config: { scene: 'casual', systemPrompt: 'Be concise' },
        clientId: null,
      }),
    );
    expect(result.data).toMatchObject({ id: 'chat-1', userId: 'user-1' });
  });

  it('rejects chat creation without a user id', async () => {
    await expect(
      service.createChat({ title: 'Assistant' }, undefined as any),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(chatRepo.save).not.toHaveBeenCalled();
  });

  it('returns a scoped chat or throws when not found', async () => {
    chatRepo.findOne.mockResolvedValueOnce({ id: 'chat-1', userId: 'user-1' });
    const found = await service.getChat('chat-1', { userId: 'user-1' });
    expect(found.data).toMatchObject({ id: 'chat-1' });
    expect(chatRepo.findOne).toHaveBeenCalledWith({
      where: { id: 'chat-1', userId: 'user-1' },
    });

    chatRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.getChat('chat-2', { userId: 'user-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('merges partial config updates while preserving existing values', async () => {
    chatRepo.findOne
      .mockResolvedValueOnce({
        id: 'chat-1',
        userId: 'user-1',
        title: 'Old',
        description: 'Old description',
        config: { scene: 'casual', systemPrompt: 'Old prompt' },
        clientId: null,
      })
      .mockResolvedValueOnce({
        id: 'chat-1',
        userId: 'user-1',
        title: 'New',
        config: { scene: 'casual', systemPrompt: 'New prompt' },
      });

    const result = await service.updateChat(
      'chat-1',
      { title: 'New', config: { systemPrompt: 'New prompt' } },
      { userId: 'user-1' },
    );

    expect(chatRepo.update).toHaveBeenCalledWith(
      { id: 'chat-1', userId: 'user-1' },
      expect.objectContaining({
        title: 'New',
        description: 'Old description',
        config: { scene: 'casual', systemPrompt: 'New prompt' },
      }),
    );
    expect(result.data).toMatchObject({ title: 'New' });
  });

  it('prevents deleting a default chat agent', async () => {
    chatRepo.findOne.mockResolvedValue({
      id: 'chat-1',
      userId: 'user-1',
      config: { isDefault: true },
    });

    await expect(service.deleteChat('chat-1', { userId: 'user-1' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(chatRepo.delete).not.toHaveBeenCalled();
  });

  it('deletes a custom chat agent scoped to its owner', async () => {
    chatRepo.findOne.mockResolvedValue({
      id: 'chat-1',
      userId: 'user-1',
      config: { scene: 'casual' },
    });

    const result = await service.deleteChat('chat-1', { userId: 'user-1' });

    expect(chatRepo.delete).toHaveBeenCalledWith({ id: 'chat-1', userId: 'user-1' });
    expect(result.data).toEqual({ success: true });
  });

  it('lists user chats excluding builtin agents with clamped pagination', async () => {
    const qb = createQueryBuilderMock();
    chatRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.listChat({ page: 0, pageSize: 500 }, { userId: 'user-1' });

    expect(qb.where).toHaveBeenCalledWith('g.user_id = :userId', { userId: 'user-1' });
    expect(qb.andWhere).toHaveBeenCalledWith('g.source != :source', {
      source: CHAT_SOURCE.BUILTIN,
    });
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(100);
    expect(result.data).toMatchObject({ page: 1, pageSize: 100, total: 1 });
  });
});
