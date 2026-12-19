import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MessageService } from './message.service';

function createQueryBuilderMock() {
  const qb: any = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'message-1' }], 1]),
  };
  return qb;
}

describe('messageService (AI chat persistence)', () => {
  let messageRepo: any;
  let service: MessageService;

  beforeEach(() => {
    messageRepo = {
      create: jest.fn((input: any) => ({ id: 'message-1', ...input })),
      save: jest.fn(async (entity: any) => entity),
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      find: jest.fn(),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    service = new MessageService(messageRepo);
  });

  it('creates a message scoped to the requesting user with defaults', async () => {
    const result = await service.createMessage(
      {
        role: 'user',
        content: 'Hello',
        sessionId: 'session-1',
        chatId: 'chat-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
      },
      { user: { userId: 'user-1' } },
    );

    expect(messageRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        role: 'user',
        content: 'Hello',
        sessionId: 'session-1',
        chatId: 'chat-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        userId: 'user-1',
        favorite: false,
        parentId: null,
        quotaId: null,
      }),
    );
    expect(result.code).toBe(200);
    expect(result.data).toMatchObject({ id: 'message-1', userId: 'user-1' });
  });

  it('rejects message creation without a user id', async () => {
    await expect(
      service.createMessage({ role: 'user', content: 'Hello' }, undefined as any),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(messageRepo.save).not.toHaveBeenCalled();
  });

  it('lists messages with user/session/chat scoping and clamps pagination', async () => {
    const qb = createQueryBuilderMock();
    messageRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.listMessages(
      { page: 0, pageSize: 500, sessionId: 'session-1', chatId: 'chat-1' },
      { userId: 'user-1' },
    );

    expect(qb.where).toHaveBeenCalledWith('m.user_id = :userId', { userId: 'user-1' });
    expect(qb.andWhere).toHaveBeenCalledWith('m.session_id = :sessionId', {
      sessionId: 'session-1',
    });
    expect(qb.andWhere).toHaveBeenCalledWith('m.chat_id = :chatId', { chatId: 'chat-1' });
    expect(qb.orderBy).toHaveBeenCalledWith('m.create_time', 'ASC');
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(200);
    expect(result.data).toMatchObject({
      items: [{ id: 'message-1' }],
      total: 1,
      page: 1,
      pageSize: 200,
    });
  });

  it('returns a scoped message or throws when another user owns it', async () => {
    messageRepo.findOne.mockResolvedValueOnce({ id: 'message-1', userId: 'user-1' });
    const result = await service.getMessage('message-1', { userId: 'user-1' });
    expect(result.data).toMatchObject({ id: 'message-1' });

    messageRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.getMessage('message-2', { userId: 'user-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('toggles a favorite flag on a scoped message', async () => {
    messageRepo.findOne
      .mockResolvedValueOnce({ id: 'message-1', userId: 'user-1', favorite: false })
      .mockResolvedValueOnce({ id: 'message-1', userId: 'user-1', favorite: true });

    const result = await service.toggleFavorite(
      'message-1',
      { favorite: true },
      { userId: 'user-1' },
    );

    expect(messageRepo.update).toHaveBeenCalledWith(
      { id: 'message-1', userId: 'user-1' },
      { favorite: true },
    );
    expect(result.data).toMatchObject({ favorite: true });
  });

  it('clears parent/quota references before deleting a message', async () => {
    messageRepo.findOne.mockResolvedValue({ id: 'message-1', userId: 'user-1' });

    const result = await service.deleteMessage('message-1', { userId: 'user-1' });

    expect(messageRepo.update).toHaveBeenCalledWith(
      { userId: 'user-1', parentId: 'message-1' },
      { parentId: null },
    );
    expect(messageRepo.update).toHaveBeenCalledWith(
      { userId: 'user-1', quotaId: 'message-1' },
      { quotaId: null },
    );
    expect(messageRepo.delete).toHaveBeenCalledWith({ id: 'message-1', userId: 'user-1' });
    expect(result.data).toEqual({ success: true });
  });

  it('lists messages by session in chronological order', async () => {
    messageRepo.find.mockResolvedValue([{ id: 'message-1' }]);

    const result = await service.listMessagesBySession('session-1', {
      user: { userId: 'user-1' },
    });

    expect(messageRepo.find).toHaveBeenCalledWith({
      where: { sessionId: 'session-1', userId: 'user-1' },
      order: { createTime: 'ASC' },
    });
    expect(result.data).toEqual([{ id: 'message-1' }]);
  });
});
