import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => ({
        status: true,
        data,
      })),
      catchError((err) => {
        console.error('Error caught in interceptor:', err);
        return [
          {
            status: false,
            data: null,
            error: err?.response || { message: err.message || 'Unknown error' },
          },
        ];
      }),
    );
  }
}
