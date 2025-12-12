import {
  SetMetadata,
  applyDecorators,
  UseInterceptors,
  Injectable,
  NestInterceptor,
  CallHandler,
  ExecutionContext,
} from '@nestjs/common';
import { switchMap } from 'rxjs';

// Stream 配置选项接口
// @param type - 'raw' = 原始字节流, 'event' = 逻辑事件流
type StreamType = 'raw' | 'event';
export interface StreamOptions {
  // event?: string;
  // keepAlive?: boolean;
  // heartbeatInterval?: number;
  /**
   * 是否为原始流模式（Web ReadableStream / Response）
   * - @param type - 'raw' = Web ReadableStream, 'event' = 逻辑 Response
   */
  type?: StreamType;
}

// Stream 元数据键
export const STREAM_METADATA = 'STREAM_METADATA';

/**
 * 超简化版 @Stream 装饰器
 */
export function Stream(): MethodDecorator;
export function Stream(options: StreamOptions): MethodDecorator;
export function Stream(options?: StreamOptions): MethodDecorator {
  return applyDecorators(
    SetMetadata(STREAM_METADATA, options || {}),
    UseInterceptors(StreamInterceptor),
  );
}

@Injectable()
export class StreamInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): any {
    const response = context.switchToHttp().getResponse();
    const metadata: StreamOptions =
      Reflect.getMetadata(STREAM_METADATA, context.getHandler()) || {};
    const isRaw = metadata.type === 'raw';

    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'x-vercel-ai-ui-message-stream': 'v1',
      Connection: 'keep-alive',
    });

    return next.handle().pipe(
      switchMap(async (data) => {
        if (isRaw) {
          await this.readableStreamRowStream(data, response, context);
        } else {
          await this.asyncIteratorEventStream(data, response, context);
        }
        return undefined;
      }),
    );
  }
  /**
   * 处理 AsyncIterable（如 LangChain stream）
   */
  private async asyncIteratorEventStream(stream: any, response: any, context: ExecutionContext) {
    try {
      for await (const chunk of await stream) {
        response.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }
      response.write(`data: [DONE]\n\n`);
    } catch (err) {
      console.error('[LLM Stream Error]', err);
      response.write(`data: ${JSON.stringify({ error: 'stream_error', detail: err.message })}\n\n`);
    } finally {
      response.end();
    }
  }

  /**
   * 处理 Web ReadableStream（通过 reader）
   */
  private async readableStreamRowStream(data: any, response: any, context: ExecutionContext) {
    const reader = data.getReader ? data.getReader() : data.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = new TextDecoder().decode(value);
      response.write(text);
    }
    response.end();
  }
}
