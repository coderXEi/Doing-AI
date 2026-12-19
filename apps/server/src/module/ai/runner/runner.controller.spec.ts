import { BadRequestException, HttpException } from '@nestjs/common';
import { createAgentGraph } from '@do-kit/strategy';
import { ResultData } from 'src/common/utils/result';
import { MessageService } from '../message/message.service';
import { ProviderService } from '../provider/provider.service';
import { AiUsageStatus } from '../usage/entities/usage-log.entity';
import { UsageService } from '../usage/usage.service';
import { RunnerController } from './runner.controller';

jest.mock('@do-kit/agents', () => ({ augmentAgent: jest.fn() }));
jest.mock('@do-kit/strategy', () => ({ createAgentGraph: jest.fn() }));

function createResponse() {
  const writes: string[] = [];
  return {
    writes,
    writeHead: jest.fn(),
    write: jest.fn((chunk: string) => {
      writes.push(chunk);
      return true;
    }),
    end: jest.fn(),
  };
}

function asyncIterableOf<T>(items: T[]) {
  return {
    async *[Symbol.asyncIterator]() {
      for (const item of items) {
        yield item;
      }
    },
  };
}

describe('runnerController (AI chat chain)', () => {
  let controller: RunnerController;
  let providerService: { resolveChatModel: jest.Mock };
  let messageService: jest.Mocked<Pick<MessageService, 'createMessage' | 'listMessages'>>;
  let usageService: { recordUsage: jest.Mock };

  const createAgentGraphMock = createAgentGraph as unknown as jest.Mock;
  const user = { userId: 'user-1' } as any;
  const resolvedModel = {
    llm: { fake: 'llm' },
    provider: 'deepseek',
    model: 'deepseek-chat',
    providerEntity: { provider: 'deepseek' },
    modelEntity: {
      modelId: 'deepseek-chat',
      pricing: { inputPer1M: 1, outputPer1M: 2, currency: 'USD' },
    },
    adapterId: 'deepseek',
    selection: { provider: 'deepseek', model: 'deepseek-chat', temperature: 0 },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    providerService = {
      resolveChatModel: jest.fn().mockResolvedValue(resolvedModel),
    };
    messageService = {
      createMessage: jest.fn().mockResolvedValue(ResultData.ok({})),
      listMessages: jest.fn().mockResolvedValue(ResultData.ok({ items: [] })),
    };
    usageService = {
      recordUsage: jest.fn().mockResolvedValue({}),
    };
    controller = new RunnerController(
      providerService as unknown as ProviderService,
      messageService as unknown as MessageService,
      usageService as unknown as UsageService,
    );
  });

  it.each([
    ['sessionId', { sessionId: '', chatId: 'chat-1', content: 'hello' }, 'Session ID is required'],
    [
      'content',
      { sessionId: 'session-1', chatId: 'chat-1', content: '   ' },
      'Content is required',
    ],
  ])(
    'rejects a request with an empty %s before resolving a model',
    async (_field, body, message) => {
      const response = createResponse();

      await expect(controller.chat(body as any, user, response as any)).rejects.toThrow(
        new HttpException(message, 400),
      );
      expect(providerService.resolveChatModel).not.toHaveBeenCalled();
      expect(response.writeHead).not.toHaveBeenCalled();
      expect(messageService.createMessage).not.toHaveBeenCalled();
    },
  );

  it('uses the DB-resolved model, streams tokens, and records token/cost usage', async () => {
    const history = [
      { role: 'user', content: 'previous question' },
      { role: 'assistant', content: 'previous answer' },
    ];
    messageService.listMessages.mockResolvedValue(ResultData.ok({ items: history }) as any);
    createAgentGraphMock.mockResolvedValue(
      asyncIterableOf([
        { type: 'running', token: 'Hel' },
        { type: 'running', token: 'lo' },
        { type: 'done', usage: { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 } },
      ]),
    );
    const response = createResponse();

    await controller.chat(
      {
        sessionId: 'session-1',
        chatId: 'chat-1',
        content: '  Hello AI  ',
      },
      user,
      response as any,
    );

    expect(providerService.resolveChatModel).toHaveBeenCalledWith({
      userId: 'user-1',
      provider: undefined,
      model: undefined,
      temperature: undefined,
      maxTokens: undefined,
    });
    expect(messageService.createMessage).toHaveBeenNthCalledWith(
      1,
      {
        role: 'user',
        content: 'Hello AI',
        sessionId: 'session-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        chatId: 'chat-1',
      },
      user,
    );
    expect(messageService.listMessages).toHaveBeenCalledWith(
      { sessionId: 'session-1', page: 1, pageSize: 50 },
      user,
    );
    expect(createAgentGraphMock).toHaveBeenCalledWith(
      {
        input: 'Hello AI',
        messages: [
          { role: 'user', content: 'previous question' },
          { role: 'assistant', content: 'previous answer' },
        ],
      },
      {
        model: resolvedModel.llm,
        history: [
          { role: 'user', content: 'previous question' },
          { role: 'assistant', content: 'previous answer' },
        ],
      },
    );
    expect(response.writes).toEqual([
      'event:message\ndata:{"type":"running","token":"Hel"}\n\n',
      'event:message\ndata:{"type":"running","token":"lo"}\n\n',
      'event:message\ndata:{"type":"done","usage":{"prompt_tokens":10,"completion_tokens":2,"total_tokens":12}}\n\n',
      'event:done\ndata:[DONE]\n\n',
    ]);
    expect(response.end).toHaveBeenCalledTimes(1);
    expect(messageService.createMessage).toHaveBeenNthCalledWith(
      2,
      {
        role: 'assistant',
        content: 'Hello',
        sessionId: 'session-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        chatId: 'chat-1',
      },
      user,
    );
    expect(usageService.recordUsage).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        provider: 'deepseek',
        model: 'deepseek-chat',
        sessionId: 'session-1',
        chatId: 'chat-1',
        promptTokens: 10,
        completionTokens: 2,
        totalTokens: 12,
        pricing: resolvedModel.modelEntity.pricing,
        status: AiUsageStatus.SUCCESS,
        errorMessage: null,
        metadata: { endpoint: 'chat', estimated: false },
      }),
    );
  });

  it('reports a stream failure as an SSE error and records an error usage row', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const loggerError = jest
      .spyOn((controller as any).logger, 'error')
      .mockImplementation(() => {});
    messageService.listMessages.mockResolvedValue(ResultData.ok({ items: [] }) as any);
    createAgentGraphMock.mockResolvedValue({
      async *[Symbol.asyncIterator]() {
        yield { token: 'partial' };
        throw new Error('stream failed');
      },
    });
    const response = createResponse();

    await controller.chat(
      { sessionId: 'session-1', chatId: 'chat-1', content: 'Hi' },
      user,
      response as any,
    );

    expect(response.write).toHaveBeenCalledWith(expect.stringContaining('event:error'));
    expect(response.write).toHaveBeenCalledWith(expect.stringContaining('stream failed'));
    expect(response.end).toHaveBeenCalledTimes(1);
    expect(messageService.createMessage).toHaveBeenCalledTimes(1);
    expect(usageService.recordUsage).toHaveBeenCalledWith(
      expect.objectContaining({
        status: AiUsageStatus.ERROR,
        errorMessage: 'stream failed',
        provider: 'deepseek',
        model: 'deepseek-chat',
        metadata: { endpoint: 'chat', estimated: true },
      }),
    );
    consoleError.mockRestore();
    loggerError.mockRestore();
  });

  it('does not write SSE headers when model resolution fails', async () => {
    providerService.resolveChatModel.mockRejectedValue(
      new BadRequestException('No AI model is configured or selected'),
    );
    const response = createResponse();

    await expect(
      controller.chat(
        { sessionId: 'session-1', chatId: 'chat-1', content: 'Hi' },
        user,
        response as any,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(response.writeHead).not.toHaveBeenCalled();
    expect(usageService.recordUsage).not.toHaveBeenCalled();
  });
});
