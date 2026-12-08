import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { getSafeRequestPath } from '@utils/logger.util';
import { LogInfoPayload } from '@types&interfaces/logger.types';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { NANOSECONDS_PER_MILLISECOND, MESSAGES } from '@constants/general.constants';
import { STATUS_CODE_ZERO } from '@constants/api.constants';

/**
 * One `http` log line per request: method, route template, status, latency, success.
 * Request and response bodies are deliberately not logged: nearly every field in them
 * is PII and would be masked anyway, so they only add volume. Record ids are logged
 * by the services as business events, and error details by AllExceptionsFilter.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();

    const method = request.method;
    const path = getSafeRequestPath(request);

    const start = process.hrtime.bigint();

    const logRequest = (success: boolean, statusCode: number): void => {
      const end = process.hrtime.bigint();
      const latencyMs = Number(end - start) / NANOSECONDS_PER_MILLISECOND;

      const payload: LogInfoPayload = {
        success,
        timestamp: new Date().toISOString(),
        method,
        path,
        statusCode,
        latencyMs,
      };

      AppLogger.http(MESSAGES.HTTP_REQUEST_COMPLETED_MESSAGE, payload);
    };

    return next.handle().pipe(
      tap({
        next: () => {
          const response = httpContext.getResponse<Response>();
          const statusCode = response?.statusCode ?? STATUS_CODE_ZERO;
          logRequest(true, statusCode);
        },
        error: (exception: unknown) => {
          const statusFromException =
            exception instanceof HttpException
              ? exception.getStatus()
              : STATUS_CODE_ZERO;
          logRequest(false, statusFromException);
        },
      }),
    );
  }
}
