import { ArgumentsHost, Catch, ExceptionFilter, HttpException, } from '@nestjs/common';
import type { Request, Response } from 'express';
import { BusinessException } from '../exceptions/business-exception.class';
import type { ErrorDefinition, UnifiedErrorResponse } from '@types&interfaces/errors.types';
import {
  coerceHttpResponseStatus,
  mapHttpStatusToErrorDefinition,
  parseErrorStack,
} from '@utils/errors.util';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { SYSTEM_ERRORS } from '@constants/api.constants';
import { normalizeToCamelCase } from '@utils/case-keys.util';
import { getSafeRequestPath } from '@utils/logger.util';


@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const { file, function: functionName, line } = parseErrorStack(
      (exception as Error)?.stack,
    );
    const timestamp = new Date().toISOString();

    let definition: ErrorDefinition = SYSTEM_ERRORS.INTERNAL_SERVER_ERROR;
    let httpStatus: number = definition.httpStatus;

    if (exception instanceof BusinessException) {
      const businessResponse = exception.getResponse() as UnifiedErrorResponse;
      const errorPart = businessResponse?.error;
      const { code, message } = errorPart;
      httpStatus = exception.getStatus();
      definition = {
        code: code ?? SYSTEM_ERRORS.UNKNOWN_ERROR.code,
        message: message ?? SYSTEM_ERRORS.UNKNOWN_ERROR.message,
        httpStatus,
        details: errorPart?.details,
      };
    } else if (exception instanceof HttpException) {
      httpStatus = exception.getStatus();
      definition = mapHttpStatusToErrorDefinition(httpStatus);
    }

    httpStatus = coerceHttpResponseStatus(httpStatus);

    const { code, message } = definition;
    const details =
      definition.details != null &&
      typeof definition.details === 'object'
        ? (normalizeToCamelCase(definition.details) as Record<string, unknown>)
        : definition.details ?? undefined;
    const payload: UnifiedErrorResponse = {
      success: false,
      error: {
        code,
        message,
        details,
      },
    };

    this.logError({
      timestamp,
      errorCode: payload.error.code,
      message: payload.error.message,
      file,
      function: functionName,
      line,
      path: getSafeRequestPath(request),
      method: request.method,
    });

    response.status(httpStatus).json(payload);
  }

  private logError(payload: {
    timestamp: string;
    errorCode?: string;
    message?: string;
    file?: string;
    function?: string;
    line?: number;
    path?: string;
    method?: string;
  }): void {
    AppLogger.error(
      payload.message ?? SYSTEM_ERRORS.UNKNOWN_ERROR.message,
      {
        timestamp: payload.timestamp,
        errorCode: payload.errorCode,
        message:
          payload.message ?? SYSTEM_ERRORS.UNKNOWN_ERROR.message,
        file: payload.file,
        function: payload.function,
        line: payload.line,
        path: payload.path,
        method: payload.method,
      },
    );
  }
}
