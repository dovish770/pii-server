import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { CONFIG_KEYS, KEY_NAMES } from '@constants/general.constants';
import type { AppConfig } from '@types&interfaces/config.types';

//FIle must be reviewed by human!
@Injectable()
export class IpAllowlistGuard implements CanActivate {
  constructor(private readonly configService: ConfigService<AppConfig>) { }

  canActivate(context: ExecutionContext): boolean {
    const allowedIp = this.configService.get<string>(CONFIG_KEYS.ALLOWED_IP);
    if (!allowedIp?.trim()) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const clientIp = this.resolveClientIp(request);

    if (!clientIp || clientIp !== allowedIp.trim()) {
      return false;
    }

    return true;
  }

  private resolveClientIp(request: Request): string | undefined {
    const forwarded = request.headers[KEY_NAMES.X_FORWARDED_FOR];
    const forwardedFirst =
      typeof forwarded === 'string'
        ? forwarded.split(',')[0]?.trim()
        : Array.isArray(forwarded)
          ? forwarded[0]?.trim()
          : undefined;

    const raw =
      forwardedFirst ||
      request.ip ||
      request.socket?.remoteAddress ||
      undefined;

    return raw ? raw.trim() : undefined;
  }
}
