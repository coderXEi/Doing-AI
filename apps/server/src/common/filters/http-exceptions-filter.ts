import { Catch, HttpException, ExceptionFilter, ArgumentsHost, HttpStatus } from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception.getStatus();

    // Skip redirect responses (3xx status codes) - used by OAuth/Better Auth
    // These should pass through untouched to the client
    if (status >= 300 && status < 400) {
      // Let redirect responses pass through with their original status
      return;
    }

    const exceptionResponse = exception.getResponse();
    let message = exceptionResponse.message ?? 'Service Error';

    if (Array.isArray(exceptionResponse?.message)) {
      message = exceptionResponse.message[0];
    }

    response.status(200).json({
      code: status,
      msg: message,
      data: null,
    });
  }
}
