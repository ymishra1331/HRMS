import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
} from '@nestjs/common';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable()
export class ErrorInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    return next.handle().pipe(
      catchError((error) => {
        const statusCode =
          error instanceof HttpException ? error.getStatus() : 500;

        const message =
          error instanceof HttpException
            ? error.message
            : 'Internal Server Error';

        return throwError(() => ({
          success: false,
          statusCode,
          message,
          path: request.url,
          timestamp: new Date().toISOString(),
        }));
      }),
    );
  }
}
