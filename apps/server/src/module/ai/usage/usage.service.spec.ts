import { UsageService } from './usage.service';

function createQueryBuilderMock() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[{ id: 'log-1' }], 2]),
    getRawOne: jest.fn().mockResolvedValue({
      calls: '2',
      prompt_tokens: '100',
      completion_tokens: '50',
      total_tokens: '150',
      cost: '0.25',
    }),
  } as any;
}

describe('usageService (AI call/token/cost logging)', () => {
  let usageRepo: any;
  let service: UsageService;

  beforeEach(() => {
    usageRepo = {
      create: jest.fn((input: any) => ({ id: 'log-1', ...input })),
      save: jest.fn(async (entity: any) => entity),
      createQueryBuilder: jest.fn(),
    };
    service = new UsageService(usageRepo);
  });

  it('records token totals and computes cost from model pricing', async () => {
    const saved = await service.recordUsage({
      userId: 'user-1',
      provider: 'deepseek',
      model: 'deepseek-chat',
      sessionId: 'session-1',
      chatId: 'chat-1',
      promptTokens: 1000,
      completionTokens: 500,
      pricing: { inputPer1M: 0.5, outputPer1M: 1.5, currency: 'usd' },
      latencyMs: 321,
      metadata: { endpoint: 'chat', estimated: false },
    });

    expect(usageRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        promptTokens: 1000,
        completionTokens: 500,
        totalTokens: 1500,
        cost: 0.00125,
        currency: 'USD',
        status: 'success',
        latencyMs: 321,
      }),
    );
    expect(saved).toMatchObject({ totalTokens: 1500, cost: 0.00125 });
  });

  it('does not fail the chat request when usage persistence fails', async () => {
    usageRepo.save.mockRejectedValue(new Error('database down'));
    const loggerWarn = jest.spyOn((service as any).logger, 'warn').mockImplementation(() => {});

    await expect(
      service.recordUsage({
        userId: 'user-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        promptTokens: 10,
        completionTokens: 5,
      }),
    ).resolves.toBeNull();
    expect(loggerWarn).toHaveBeenCalled();
    loggerWarn.mockRestore();
  });

  it('lists only the current user usage by default and includes filters and summary', async () => {
    const listQb = createQueryBuilderMock();
    const summaryQb = createQueryBuilderMock();
    usageRepo.createQueryBuilder.mockReturnValueOnce(listQb).mockReturnValueOnce(summaryQb);

    const result = await service.listUsage(
      { page: 0, pageSize: 500, provider: 'deepseek', status: 'success' },
      'user-1',
      false,
    );

    expect(listQb.andWhere).toHaveBeenCalledWith('u.user_id = :userId', { userId: 'user-1' });
    expect(listQb.andWhere).toHaveBeenCalledWith('u.provider = :provider', {
      provider: 'deepseek',
    });
    expect(listQb.andWhere).toHaveBeenCalledWith('u.status = :status', { status: 'success' });
    expect(listQb.orderBy).toHaveBeenCalledWith('u.created_at', 'DESC');
    expect(listQb.skip).toHaveBeenCalledWith(0);
    expect(listQb.take).toHaveBeenCalledWith(100);
    expect(summaryQb.andWhere).toHaveBeenCalledWith('u.user_id = :userId', {
      userId: 'user-1',
    });
    expect(result.data).toMatchObject({
      items: [{ id: 'log-1' }],
      total: 2,
      page: 1,
      pageSize: 100,
      summary: {
        calls: 2,
        promptTokens: 100,
        completionTokens: 50,
        totalTokens: 150,
        cost: 0.25,
      },
    });
  });

  it('allows admins to query all users without applying the user scope', async () => {
    const listQb = createQueryBuilderMock();
    const summaryQb = createQueryBuilderMock();
    usageRepo.createQueryBuilder.mockReturnValueOnce(listQb).mockReturnValueOnce(summaryQb);

    await service.listUsage({ userId: 'user-2' }, 'admin-1', true);

    expect(listQb.andWhere).not.toHaveBeenCalledWith('u.user_id = :userId', expect.anything());
    expect(listQb.andWhere).toHaveBeenCalledWith('u.user_id = :filterUserId', {
      filterUserId: 'user-2',
    });
    expect(summaryQb.andWhere).not.toHaveBeenCalledWith('u.user_id = :userId', expect.anything());
  });
});
