import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import type { Request } from 'express';
import { CONFIG_KEYS, KEY_NAMES } from '@constants/general.constants';
import type { AppConfig } from '@types&interfaces/config.types';
import { API_ERROR_CODES, API_HTTP_STATUS_CODES, AUTH_ERROR_MESSAGES, BEARER_PREFIX } from '@constants/api.constants';
import { BUFFER_ENCODING_INPUT } from '@constants/encryption.constants';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';

@Injectable()
export class StaticTokenAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService<AppConfig>) { }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const presented = this.extractPresentedToken(request);
    const expected = this.configService.getOrThrow<string>(CONFIG_KEYS.API_AUTH_TOKEN);

    if (!presented || !this.timingSafeStringEqual(presented, expected)) {
      const message = presented ? AUTH_ERROR_MESSAGES.INVALID_TOKEN : AUTH_ERROR_MESSAGES.MISSING_TOKEN;
      throw new BusinessException({
        code: API_ERROR_CODES.UNAUTHORIZED,
        message,
        httpStatus: API_HTTP_STATUS_CODES.UNAUTHORIZED,
      });
    }

    return true;
  }

  private extractPresentedToken(request: Request): string | undefined {
    const bearer = this.parseBearerAuthorization(request.headers.authorization);
    if (bearer) {
      return bearer;
    }
    //might need to change this to the other header name
    return this.normalizeSingleHeaderValue(request.headers[KEY_NAMES.AUTH]);
  }

  private parseBearerAuthorization(authorization: unknown): string | undefined {
    if (typeof authorization !== 'string') {
      return undefined;
    }
    const match = BEARER_PREFIX.exec(authorization.trim());
    const token = match?.[1]?.trim();
    return token || undefined;
  }

  private normalizeSingleHeaderValue(value: unknown): string | undefined {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed || undefined;
    }
    if (Array.isArray(value) && value.length > 0) {
      const firstString = value.find((entry): entry is string => typeof entry === 'string');
      if (firstString === undefined) {
        return undefined;
      }
      const trimmed = firstString.trim();
      return trimmed || undefined;
    }
    return undefined;
  }

  private timingSafeStringEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a, BUFFER_ENCODING_INPUT);
    const bufB = Buffer.from(b, BUFFER_ENCODING_INPUT);
    if (bufA.length !== bufB.length) {
      return false;
    }
    return timingSafeEqual(bufA, bufB);
  }
}
