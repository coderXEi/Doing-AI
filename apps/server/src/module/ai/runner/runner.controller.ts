import { Body, Controller, HttpException, HttpStatus, Logger, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { User, UserDto } from 'src/module/system/user/user.decorator';
import { Stream } from 'src/common/decorators/stream.decorator';
import { augmentAgent } from '@do-kit/agents';
import { createAgentGraph } from '@do-kit/strategy';
import { ChatRequestDto, RunModelDto } from './dto/index.dto';
import { MessageService } from '../message/message.service';
import { ProviderService } from '../provider/provider.service';
import { UsageService } from '../usage/usage.service';
import { AiUsageStatus } from '../usage/entities/usage-log.entity';

interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

@ApiTags('AI Runner')
@Controller('ai/runner')
@ApiBearerAuth()
export class RunnerController {
  private readonly logger = new Logger(RunnerController.name);

  constructor(
    private readonly providerService: ProviderService,
    private readonly messageService: MessageService,
    private readonly usageService: UsageService,
  ) {}

  private resolveUserId(user: any): string {
    return String(user?.user?.userId || user?.userId || user?.user?.id || user?.id || '');
  }

  private toPositiveNumber(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
  }

  private extractUsage(chunk: any): TokenUsage {
    const candidates = [
      chunk?.usage,
      chunk?.usage_metadata,
      chunk?.metadata?.usage,
      chunk?.data?.usage,
      chunk?.data?.chunk?.message?.response_metadata?.usage,
      chunk?.message?.response_metadata?.usage,
    ];

    for (const raw of candidates) {
      if (!raw || typeof raw !== 'object') continue;

      const promptTokens = this.toPositiveNumber(
        raw.prompt_tokens ?? raw.promptTokens ?? raw.input_tokens ?? raw.inputTokens,
      );
      const completionTokens = this.toPositiveNumber(
        raw.completion_tokens ?? raw.completionTokens ?? raw.output_tokens ?? raw.outputTokens,
      );
      const totalTokens =
        this.toPositiveNumber(raw.total_tokens ?? raw.totalTokens) ||
        promptTokens + completionTokens;

      if (promptTokens || completionTokens || totalTokens) {
        return { promptTokens, completionTokens, totalTokens };
      }
    }

    return { promptTokens: 0, completionTokens: 0, totalTokens: 0 };
  }

  private estimateTokens(text: string): number {
    if (!text) return 0;
    return Math.max(1, Math.ceil(text.length / 3));
  }

  private mergeUsage(current: TokenUsage, next: TokenUsage): TokenUsage {
    return {
      promptTokens: Math.max(current.promptTokens, next.promptTokens),
      completionTokens: Math.max(current.completionTokens, next.completionTokens),
      totalTokens: Math.max(
        current.totalTokens,
        next.totalTokens,
        current.promptTokens + current.completionTokens,
        next.promptTokens + next.completionTokens,
      ),
    };
  }

  /**
   * @description Run model with augmentation
   * @descCN 增强运行模型
   */
  @Post('/augment/rewrite')
  @Stream({ type: 'raw' })
  async runnerSimpleWrite(@Body() body: RunModelDto, @User() user: UserDto) {
    const { provider, model, messages, toolDefinitions, prompt } = body;
    const startedAt = Date.now();
    try {
      const resolved = await this.providerService.resolveChatModel({
        userId: this.resolveUserId(user),
        provider,
        model,
        maxTokens: body.max_tokens,
      });

      const result = augmentAgent({
        model: resolved.llm,
        messages,
        toolDefinitions,
      });

      const promptText = `${JSON.stringify(messages ?? [])}\n${prompt ?? ''}`;
      const promptTokens = this.estimateTokens(promptText);
      await this.usageService.recordUsage({
        userId: this.resolveUserId(user),
        provider: resolved.provider,
        model: resolved.model,
        promptTokens,
        completionTokens: 0,
        totalTokens: promptTokens,
        pricing: resolved.modelEntity?.pricing ?? null,
        latencyMs: Date.now() - startedAt,
        status: AiUsageStatus.SUCCESS,
        metadata: { endpoint: 'augment', estimated: true },
      });

      return result.toUIMessageStreamResponse();
    } catch (error: any) {
      if (error instanceof HttpException) throw error;
      throw new HttpException(
        error?.message || 'Failed to run augmented model',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * @description Chat endpoint with SSE - Server manages message creation
   * @descCN 聊天端点 (SSE) - 服务端管理消息创建
   * 1. Resolve provider/model from DB or user preference
   * 2. Create user message
   * 3. Load history messages as context
   * 4. Call AI and stream response
   * 5. After completion, create AI message and record token/cost usage
   */
  @ApiOperation({ summary: 'Chat with AI (SSE, server manages messages)' })
  @ApiBody({ type: ChatRequestDto })
  @Post('/chat')
  async chat(
    @Body() body: ChatRequestDto,
    @User() user: UserDto,
    @Res() response: Response,
  ): Promise<any> {
    const { sessionId, content, provider, model, temperature, maxTokens, chatId } = body;
    if (!sessionId) {
      throw new HttpException('Session ID is required', HttpStatus.BAD_REQUEST);
    }
    if (!content?.trim()) {
      throw new HttpException('Content is required', HttpStatus.BAD_REQUEST);
    }

    const userId = this.resolveUserId(user);
    const resolved = await this.providerService.resolveChatModel({
      userId,
      provider,
      model,
      temperature,
      maxTokens,
    });

    const actualProvider = resolved.provider;
    const actualModel = resolved.model;
    const trimmedContent = content.trim();
    const startedAt = Date.now();

    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'x-doing-ai-ui-message-stream': 'v1',
      Connection: 'keep-alive',
    });

    let historyMessages: Array<{
      role: 'system' | 'user' | 'assistant' | 'tool';
      content: string;
    }> = [];
    let usage: TokenUsage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };
    let fullContent = '';
    let usageRecorded = false;

    const recordUsage = async (status: AiUsageStatus, errorMessage?: string) => {
      if (usageRecorded) return;
      usageRecorded = true;

      let promptTokens = usage.promptTokens;
      let completionTokens = usage.completionTokens;
      let totalTokens = usage.totalTokens;
      let estimated = false;

      if (!promptTokens && !completionTokens && !totalTokens) {
        const promptText = [
          ...historyMessages.map((message) => message.content || ''),
          trimmedContent,
        ].join('\n');
        promptTokens = this.estimateTokens(promptText);
        completionTokens = this.estimateTokens(fullContent);
        totalTokens = promptTokens + completionTokens;
        estimated = true;
      } else if (!totalTokens) {
        totalTokens = promptTokens + completionTokens;
      }

      await this.usageService.recordUsage({
        userId,
        provider: actualProvider,
        model: actualModel,
        sessionId,
        chatId: chatId ?? null,
        promptTokens,
        completionTokens,
        totalTokens,
        pricing: resolved.modelEntity?.pricing ?? null,
        latencyMs: Date.now() - startedAt,
        status,
        errorMessage: errorMessage ?? null,
        metadata: { endpoint: 'chat', estimated },
      });
    };

    try {
      await this.messageService.createMessage(
        {
          role: 'user',
          content: trimmedContent,
          sessionId,
          provider: actualProvider,
          model: actualModel,
          chatId,
        },
        user,
      );

      const historyResult = await this.messageService.listMessages(
        { sessionId, page: 1, pageSize: 50 },
        user,
      );
      historyMessages = ((historyResult as any)?.data?.items || []).map((message: any) => ({
        role: message.role as 'system' | 'user' | 'assistant' | 'tool',
        content: message.content || '',
      }));

      const stream = await createAgentGraph(
        {
          input: trimmedContent,
          messages: historyMessages,
        },
        {
          model: resolved.llm,
          history: historyMessages,
        },
      );

      try {
        for await (const chunk of await stream) {
          const extracted = this.extractUsage(chunk);
          if (extracted.promptTokens || extracted.completionTokens || extracted.totalTokens) {
            usage = this.mergeUsage(usage, extracted);
          }
          if (chunk?.token) {
            fullContent += chunk.token;
          }
          response.write(`event:message\n` + `data:${JSON.stringify(chunk)}\n\n`);
        }

        response.write(`event:done\n` + `data:[DONE]\n\n`);

        if (fullContent) {
          await this.messageService.createMessage(
            {
              role: 'assistant',
              content: fullContent,
              sessionId,
              provider: actualProvider,
              model: actualModel,
              chatId,
            },
            user,
          );
        }

        await recordUsage(AiUsageStatus.SUCCESS);
      } catch (err: any) {
        this.logger.error(`[LLM Stream Error] ${err?.message || err}`, err?.stack);
        response.write(
          `event:error\n` +
            `data:${JSON.stringify({ error: 'stream_error', detail: err?.message || String(err) })}\n\n`,
        );
        await recordUsage(AiUsageStatus.ERROR, err?.message || 'stream_error');
      }
    } catch (error: any) {
      this.logger.error(`[Chat Error] ${error?.message || error}`, error?.stack);
      try {
        response.write(
          `event:error\n` +
            `data:${JSON.stringify({ error: 'chat_error', detail: error?.message || 'Failed to process chat' })}\n\n`,
        );
      } catch {
        // Response may already be closed.
      }
      await recordUsage(AiUsageStatus.ERROR, error?.message || 'Failed to process chat');
    } finally {
      response.end();
    }
  }
}
