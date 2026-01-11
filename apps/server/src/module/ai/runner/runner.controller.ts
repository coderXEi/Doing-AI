import { Controller, Post, Body, Res, HttpException, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { NotRequireAuth, User, UserDto } from 'src/module/system/user/user.decorator';
import { RunModelDto, ChatRequestDto } from './dto/index.dto';
import { ChatDeepSeek } from '@langchain/deepseek';
import { ChatZhipuAI } from '@langchain/community/chat_models/zhipuai';
import { AxiosService } from 'src/module/common/axios/axios.service';
import { ProviderService } from '../provider/provider.service';
import { MessageService } from '../message/message.service';
import { Readable } from 'node:stream';
import { augmentAgent } from '@do-kit/agents';
import { providerAdapter } from '@do-kit/agents/augment';
import { Stream } from 'src/common/decorators/stream.decorator';
import { createAgentGraph } from '@do-kit/strategy';

@ApiTags('AI Runner')
@Controller('ai/runner')
export class RunnerController {
  constructor(
    private readonly axiosService: AxiosService,
    private readonly providerService: ProviderService,
    private readonly messageService: MessageService,
  ) {}

  /**
   * @description Create LLM instance based on provider ID
   * @descCN 根据提供商ID创建LLM实例
   * @param providerId - Provider ID
   * @param model - Model name
   * @param temperature - Temperature parameter
   * @returns LLM instance
   */
  private async createLLM(providerId: string, model: string, temperature?: number) {
    let apiKey: string | undefined;
    let provider: any = null;

    try {
      provider = await this.providerService.getProviderByProviderId(providerId);
      if (provider) {
        apiKey = provider.settings?.apiKey;
      }
    } catch (error) {
      console.warn(`Failed to fetch provider ${providerId} from database:`, error);
    }

    switch (providerId.toLowerCase()) {
      case 'deepseek': {
        const dsApiKey = apiKey || process.env.DEEPSEEK_API_KEY;
        return new ChatDeepSeek({
          apiKey: dsApiKey,
          model,
          temperature: temperature ?? 0,
        });
      }

      case 'glm':
      case 'zhipu':
      case 'zhipuai': {
        const glmApiKey = apiKey || process.env.ZHIPU_API_KEY;
        return new ChatZhipuAI({
          zhipuAIApiKey: glmApiKey,
          model,
          temperature: temperature ?? 0,
        });
      }

      default:
        throw new Error(`Unsupported provider: ${providerId}`);
    }
  }

  /**
   * @description Run model simply
   * @descCN 简单运行模型
   * @param body - Run model request data
   * @returns Model response
   */
  @NotRequireAuth()
  @ApiOperation({ summary: 'Run model simply' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post()
  async runnerSimple(@Body() body: RunModelDto): Promise<any> {
    const { providerId, model, prompt, temperature } = body;
    if (!providerId) {
      throw new HttpException('Provider ID is required', HttpStatus.BAD_REQUEST);
    }
    if (!model) {
      throw new HttpException('Model is required', HttpStatus.BAD_REQUEST);
    }

    try {
      const llm = await this.createLLM(providerId, model, temperature);
      return await llm.invoke(prompt);
    } catch (error: any) {
      throw new HttpException('Failed to run model', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Run model with streaming response
   * @descCN 流式运行模型
   * @param body - Run model request data
   * @param res - Express response object
   * @returns Streaming response
   */
  @NotRequireAuth()
  @ApiOperation({ summary: 'Run model with streaming' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post('/stream')
  async runnerSimpleStream(@Body() body: RunModelDto, @Res() res: Response) {
    const { providerId, model, prompt, temperature } = body;
    if (!providerId) {
      res.status(400).end('providerId missing');
      return;
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = new Readable({ read() {} });

    (async () => {
      try {
        const llm = await this.createLLM(providerId, model, temperature);
        for await (const chunk of await llm.stream(prompt)) {
          stream.push(`${JSON.stringify(chunk)}\n`);
        }
      } catch (err) {
        console.error('[LLM Stream Error]', err);
        stream.push(`${JSON.stringify({ error: 'stream_error', detail: err.message })}\n`);
      } finally {
        stream.push(null);
      }
    })();

    stream.pipe(res);
  }

  /**
   * @description Run model with augmentation
   * @descCN 增强运行模型
   * @param body - Run model request data
   * @returns Augmented response
   */
  @NotRequireAuth()
  @Post('/augment/rewrite')
  @Stream({
    type: 'raw',
  })
  async runnerSimpleWrite(@Body() body: RunModelDto) {
    try {
      const model = providerAdapter('deepseek');
      const deepseek = model();
      const { providerId, model: modelType, messages, toolDefinitions } = body;
      if (!providerId) {
        throw new HttpException('Provider ID is required', HttpStatus.BAD_REQUEST);
      }

      const result = augmentAgent({
        model: deepseek(modelType),
        messages,
        toolDefinitions,
      });

      const response = result.toUIMessageStreamResponse();
      return response;
    } catch (error) {
      throw new HttpException('Failed to run augmented model', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Run model with Server-Sent Events
   * @descCN SSE运行模型
   * @param body - Run model request data
   * @returns SSE stream
   */
  @NotRequireAuth()
  @Post('/sse')
  @Stream()
  async runnerSimpleSse(@Body() body: RunModelDto): Promise<any> {
    try {
      const { providerId, model, prompt, temperature } = body;
      if (!providerId) {
        throw new HttpException('Provider ID is required', HttpStatus.BAD_REQUEST);
      }

      const llm = await this.createLLM(providerId, model, temperature);
      const stream = await llm.stream(prompt);
      return stream;
    } catch (error) {
      throw new HttpException('Failed to run SSE model', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * @description Chat endpoint with SSE - Server manages message creation
   * @descCN 聊天端点 (SSE) - 服务端管理消息创建
   * 1. Create user message
   * 2. Load history messages as context
   * 3. Call AI and stream response
   * 4. After completion, create AI message
   * @param body - Chat request data
   * @param user - User object
   * @returns SSE stream with AI response
   */
  @ApiBearerAuth()
  // @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Chat with AI (SSE, server manages messages)' })
  @ApiBody({ type: ChatRequestDto })
  @Post('/chat')
  // @Stream()
  async chat(
    @Body() body: ChatRequestDto,
    @User() user: UserDto,
    @Res() response: Response,
  ): Promise<any> {
    const {
      sessionId,
      content,
      providerId = 'deepseek',
      model = 'deepseek-chat',
      temperature,
    } = body;

    if (!sessionId) {
      throw new HttpException('Session ID is required', HttpStatus.BAD_REQUEST);
    }
    if (!content?.trim()) {
      throw new HttpException('Content is required', HttpStatus.BAD_REQUEST);
    }

    try {
      // 1. Create user message
      await this.messageService.createMessage(
        {
          role: 'user',
          content: content.trim(),
          sessionId,
          provider: providerId,
          model,
        },
        user,
      );

      // 2. Load history messages for context
      const historyResult = await this.messageService.listMessages(
        { sessionId, page: 1, pageSize: 50 },
        user,
      );
      const historyMessages = ((historyResult as any)?.data?.items || [])
        .reverse() // oldest first
        .map((msg: any) => ({
          role: msg.role,
          content: msg.content || '',
        }));

      // 3. Call createAgentGraph and stream response
      // createAgentGraph(initialState, context) - two parameters
      // const llm = await this.createLLM(providerId, model, temperature);
      const llm = new ChatDeepSeek({
        apiKey: 'sk-3325f95e8d644097a65ec3a73855c432',
        model,
        temperature: temperature ?? 0,
      });
      let fullContent = '';
      const stream = await createAgentGraph(
        {
          input: content.trim(),
          messages: historyMessages,
        },
        {
          model: llm,
          history: historyMessages,
        },
      );
      try {
        for await (const chunk of await stream) {
          fullContent += chunk?.token || '';
          response.write(`data: ${JSON.stringify(chunk)}\n\n`);
          console.log('🚀 ~ log fullContent ~:', chunk?.token);
        }
        response.write(`data: [DONE]\n\n`);
        if (fullContent) {
          await this.messageService.createMessage(
            {
              role: 'assistant',
              content: fullContent,
              sessionId,
              provider: providerId,
              model,
            },
            user,
          );
        }
      } catch (err) {
        console.error('[LLM Stream Error]', err);
        response.write(
          `data: ${JSON.stringify({ error: 'stream_error', detail: err.message })}\n\n`,
        );
      } finally {
        response.end();
      }

      // return stream;

      // // Create an async generator that collects response and saves message after completion
      // const self = this;
      // async function* streamWithSave() {
      //   let fullContent = '';
      //   try {
      //     for await (const chunk of stream) {
      //       // Strategy returns { node, trace, type, token, step, timestamp }
      //       // Extract token field for content
      //       const token = chunk?.token || '';
      //       if (typeof token === 'string') {
      //         fullContent += token;
      //       }
      //       yield chunk;
      //     }
      //   } finally {
      //     // 4. After completion, create AI message with full response
      //     if (fullContent) {
      //       await self.messageService.createMessage(
      //         {
      //           role: 'assistant',
      //           content: fullContent,
      //           sessionId,
      //           provider: providerId,
      //           model,
      //         },
      //         user,
      //       );
      //     }
      //   }
      // }

      // return streamWithSave();
    } catch (error: any) {
      console.error('[Chat Error]', error);
      throw new HttpException(
        error.message || 'Failed to process chat',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
