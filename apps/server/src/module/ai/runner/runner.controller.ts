import { Controller, Post, Body, Res, Sse, MessageEvent } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';
import { RunModelDto } from './dto/index.dto';
import { ChatDeepSeek } from '@langchain/deepseek';
import { ChatZhipuAI } from '@langchain/community/chat_models/zhipuai';
import { AxiosService } from 'src/module/common/axios/axios.service';
import { ProviderService } from '../provider/provider.service';
import { Readable } from 'node:stream';
import { augmentAgent } from '@do-kit/agents';
import { providerAdapter } from '@do-kit/agents/augment';
import { Stream } from 'src/common/decorators/stream.decorator';

@ApiTags('AI Run')
@NotRequireAuth()
@Controller('ai/runner')
export class RunnerController {
  constructor(
    private readonly axiosService: AxiosService,
    private readonly providerService: ProviderService,
  ) {}

  /**
   * 根据 providerId 创建对应的 LLM 实例
   */
  private async createLLM(providerId: string, model: string, temperature?: number) {
    let apiKey: string | undefined;
    let provider: any = null;

    // 尝试从数据库获取 provider 配置
    try {
      provider = await this.providerService.getProviderByProviderId(providerId);
      if (provider) {
        apiKey = provider.settings?.apiKey;
      }
    } catch (error) {
      console.warn(`Failed to fetch provider ${providerId} from database:`, error);
    }

    // 根据 providerId 选择不同的 AI 服务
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
        // GLM 使用默认 API Key（如果数据库中没有配置）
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

  @ApiOperation({ summary: '简单运行模型' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post()
  async runnerSimple(@Body() body: RunModelDto): Promise<any> {
    const { providerId, model, prompt, temperature } = body;
    if (!providerId) return {};
    if (!model) return {};

    try {
      const llm = await this.createLLM(providerId, model, temperature);
      return await llm.invoke(prompt);
    } catch (error: any) {
      return {
        error: error.message || 'Failed to run model',
      };
    }
  }

  @ApiOperation({ summary: '简单流运行模型' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post('/stream')
  async runnerSimpleStream(@Body() body: RunModelDto, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const { providerId, model, prompt, temperature } = body;
    if (!providerId) {
      res.status(400).end('providerId missing');
      return;
    }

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
        stream.push(null); // 结束流
      }
    })();

    stream.pipe(res);
  }

  @Post('/augment/rewrite')
  @Stream({
    type: 'raw',
  })
  async runnerSimpleWrite(@Body() body: RunModelDto, @Res() res: Response) {
    const model = providerAdapter('deepseek');
    const deepseek = model();
    const { providerId, model: modelType, messages, toolDefinitions } = body;
    if (!providerId) return;
    const result = augmentAgent({
      model: deepseek(modelType),
      messages,
      toolDefinitions,
    });

    const response = result.toUIMessageStreamResponse();
    return response;
  }

  @Post('/sse')
  @Stream()
  async runnerSimpleSse(@Body() body: RunModelDto): Promise<any> {
    const { providerId, model, prompt, temperature } = body;
    if (!providerId) return;
    const llm = await this.createLLM(providerId, model, temperature);
    const stream = await llm.stream(prompt);
    return stream;
  }
}
