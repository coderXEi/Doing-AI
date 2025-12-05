import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  UseInterceptors,
  applyDecorators,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Converts Date objects in the response to timestamps (milliseconds)
 */
@Injectable()
export class TransformDateInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        try {
          return this.transformDates(data);
        } catch {
          // Return original data if transformation fails, ensuring service is not affected
          return data;
        }
      }),
    );
  }

  private transformDates(obj: any, depth = 0): any {
    // Prevent stack overflow from circular references
    if (depth > 50) {
      return obj;
    }

    if (obj === null || obj === undefined) {
      return obj;
    }

    if (obj instanceof Date) {
      return obj.getTime();
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.transformDates(item, depth + 1));
    }

    if (typeof obj === 'object') {
      const result: any = {};
      for (const key of Object.keys(obj)) {
        result[key] = this.transformDates(obj[key], depth + 1);
      }
      return result;
    }

    return obj;
  }
}

/**
 * Decorator: Converts Date objects in the response to timestamps
 *
 * @example
 * // Apply to entire Controller
 * @Controller('user')
 * @DateToTimestamp()
 * export class UserController {}
 *
 * @example
 * // Apply to a single method
 * @Get('list')
 * @DateToTimestamp()
 * async getList() {}
 */
export function DateToTimestamp() {
  return applyDecorators(UseInterceptors(TransformDateInterceptor));
}
