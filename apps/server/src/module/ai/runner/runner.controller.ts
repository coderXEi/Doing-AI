import { Controller, Get, Query, Post, Body, Res, Sse } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiProperty } from '@nestjs/swagger';
import { Response } from 'express';
import { NotRequireAuth } from 'src/module/system/user/user.decorator';
import { RunModelDto } from './dto/index.dto';
import { ChatDeepSeek } from '@langchain/deepseek';
import { AxiosService } from 'src/module/common/axios/axios.service';
import { Readable } from 'node:stream';
import { IsString, IsOptional, IsNumber } from 'class-validator';

@ApiTags('AI Run')
// No authentication required for AI provider module
@NotRequireAuth()
@Controller('ai/runner')
export class RunnerController {
  constructor(private readonly axiosService: AxiosService) {}

  @ApiOperation({ summary: '简单运行模型' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post()
  async runnerSimple(@Body() body: RunModelDto) {
    const { providerId, model, prompt } = body;
    if (!providerId) return {};
    if (!model) return {};
    const llm = new ChatDeepSeek({
      model,
      temperature: 0,
    });
    return await llm.invoke(prompt);
  }

  @ApiOperation({ summary: '简单流运行模型' })
  @ApiBody({ type: RunModelDto, required: true })
  @Post('/stream')
  async runnerSimpleStream(@Body() body: RunModelDto, @Res() res: Response) {
    // 设置 Chunked 响应头
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const { providerId, model, prompt } = body;
    if (!providerId) {
      res.status(400).end('providerId missing');
      return;
    }

    const stream = new Readable({ read() {} });

    const llm = new ChatDeepSeek({
      model,
      temperature: 0,
    });

    (async () => {
      try {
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

  @Post('/sse')
  async runnerSimpleSse(@Body() body: RunModelDto, @Res() res: Response) {
    const { providerId, model, prompt } = body;
    if (!providerId) return;
    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    const stream = new Readable({ read() {} });
    const llm = new ChatDeepSeek({
      model,
      temperature: 0,
    });

    (async () => {
      try {
        for await (const chunk of await llm.stream(prompt)) {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);
          // stream.push(`${JSON.stringify(chunk)}\n`);
        }
        res.write(`data: [DONE]\n\n`);
      } catch (err) {
        console.error('[LLM Stream Error]', err);
        stream.push(`${JSON.stringify({ error: 'stream_error', detail: err.message })}\n`);
      } finally {
        stream.push(null); // ensure stream ends
      }
    })();
    return stream;
  }
}
