import { BadRequestException, NotFoundException } from '@nestjs/common';
import { SessionType } from './entities/session.entity';
import { SessionService } from './session.service';

function createQueryBuilderMock() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'session-1' }], 1]),
  } as any;
}

describe('sessionService (AI session lifecycle)', () => {
  let sessionRepo: any;
  let messageRepo: any;
  let service: SessionService;

  beforeEach(() => {
    sessionRepo = {
      create: jest.fn((input: any) => ({ ...input })),
      save: jest.fn(async (entity: any) => entity),
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    messageRepo = {
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    service = new SessionService(sessionRepo, messageRepo);
  });

  it('retries slug generation and creates a scoped session', async () => {
    const attemptedSlugs: string[] = [];
    sessionRepo.create.mockImplementation((input: any) => {
      attemptedSlugs.push(input.slug);
      return { ...input };
    });
    sessionRepo.save
      .mockRejectedValueOnce(new Error('duplicate slug'))
      .mockRejectedValueOnce(new Error('duplicate slug'))
      .mockImplementation(async (entity: any) => entity);

    const result = await service.createSession(
      { title: 'My session', chatId: 'chat-1', pinned: true },
      { user: { userId: 'user-1' } },
    );

    expect(sessionRepo.save).toHaveBeenCalledTimes(3);
    expect(attemptedSlugs).toHaveLength(3);
    expect(new Set(attemptedSlugs).size).toBe(3);
    expect(sessionRepo.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        title: 'My session',
        chatId: 'chat-1',
        pinned: true,
        type: SessionType.AGENT,
      }),
    );
    expect(result.code).toBe(200);
    expect(result.data).toMatchObject({ userId: 'user-1', title: 'My session' });
  });

  it('surfaces the last save error after three slug attempts', async () => {
    sessionRepo.save.mockRejectedValue(new Error('slug still duplicated'));

    await expect(
      service.createSession({ title: 'My session' }, { userId: 'user-1' }),
    ).rejects.toThrow('slug still duplicated');
    expect(sessionRepo.save).toHaveBeenCalledTimes(3);
  });

  it('rejects operations without a user id', async () => {
    await expect(
      service.createSession({ title: 'My session' }, undefined as any),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(sessionRepo.save).not.toHaveBeenCalled();
  });

  it('enforces ownership when reading a session', async () => {
    sessionRepo.findOne.mockResolvedValueOnce({ id: 'session-1', userId: 'user-1' });
    const found = await service.getSession('session-1', { userId: 'user-1' });
    expect(found.data).toMatchObject({ id: 'session-1' });
    expect(sessionRepo.findOne).toHaveBeenCalledWith({
      where: { id: 'session-1', userId: 'user-1' },
    });

    sessionRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.getSession('session-2', { userId: 'user-1' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates only mutable fields and scopes the update to the owner', async () => {
    sessionRepo.findOne
      .mockResolvedValueOnce({
        id: 'session-1',
        userId: 'user-1',
        title: 'Old title',
        description: 'Description',
        avatar: null,
        backgroundColor: null,
        type: SessionType.AGENT,
        chatId: 'chat-1',
        clientId: null,
        pinned: false,
      })
      .mockResolvedValueOnce({
        id: 'session-1',
        userId: 'user-1',
        title: 'New title',
        description: 'Description',
        pinned: true,
      });

    const result = await service.updateSession(
      'session-1',
      { title: 'New title', pinned: true },
      { userId: 'user-1' },
    );

    expect(sessionRepo.update).toHaveBeenCalledWith(
      { id: 'session-1', userId: 'user-1' },
      expect.objectContaining({
        title: 'New title',
        description: 'Description',
        pinned: true,
        type: SessionType.AGENT,
      }),
    );
    expect(result.data).toMatchObject({ title: 'New title', pinned: true });
  });

  it('deletes only the owner session and its messages', async () => {
    sessionRepo.findOne.mockResolvedValue({ id: 'session-1', userId: 'user-1' });

    const result = await service.deleteSession('session-1', { userId: 'user-1' });

    expect(messageRepo.delete).toHaveBeenCalledWith({
      userId: 'user-1',
      sessionId: 'session-1',
    });
    expect(sessionRepo.delete).toHaveBeenCalledWith({
      id: 'session-1',
      userId: 'user-1',
    });
    expect(result.data).toEqual({ success: true });
  });

  it('lists sessions with filters, clamping, and pinned-first order', async () => {
    const qb = createQueryBuilderMock();
    sessionRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.listSessions(
      { page: 0, pageSize: 500, chatId: 'chat-1', clientId: 'client-1', pinned: 'true' },
      { userId: 'user-1' },
    );

    expect(qb.where).toHaveBeenCalledWith('s.user_id = :userId', { userId: 'user-1' });
    expect(qb.andWhere).toHaveBeenCalledWith('s.chat_id = :chatId', { chatId: 'chat-1' });
    expect(qb.andWhere).toHaveBeenCalledWith('s.client_id = :clientId', { clientId: 'client-1' });
    expect(qb.andWhere).toHaveBeenCalledWith('s.pinned = :pinned', { pinned: true });
    expect(qb.orderBy).toHaveBeenCalledWith('s.pinned', 'DESC');
    expect(qb.addOrderBy).toHaveBeenCalledWith('s.create_time', 'DESC');
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(100);
    expect(result.data).toMatchObject({ page: 1, pageSize: 100, total: 1 });
  });
});
