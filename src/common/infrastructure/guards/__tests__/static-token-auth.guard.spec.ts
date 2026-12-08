/// <reference types="jest" />
import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { StaticTokenAuthGuard } from '../static-token-auth.guard';
import { CONFIG_KEYS } from '@constants/general.constants';
import type { AppConfig } from '@types&interfaces/config.types';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import {
  API_ERROR_CODES,
  API_HTTP_STATUS_CODES,
  AUTH_ERROR_MESSAGES,
} from '@constants/api.constants';
import { KEY_NAMES } from '@constants/general.constants';

const expectedToken = 'secret-api-token';

function createContext(request: Partial<Request>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request as Request,
    }),
  } as ExecutionContext;
}

describe('StaticTokenAuthGuard', () => {
  let guard: StaticTokenAuthGuard;
  let getOrThrow: jest.Mock;

  beforeEach(() => {
    getOrThrow = jest.fn().mockImplementation((key: string) => {
      if (key === CONFIG_KEYS.API_AUTH_TOKEN) {
        return expectedToken;
      }
      throw new Error(`unexpected config key ${key}`);
    });
    const configService = { getOrThrow } as unknown as ConfigService<AppConfig>;
    guard = new StaticTokenAuthGuard(configService);
  });

  it('allows a valid Bearer token', () => {
    const ok = guard.canActivate(
      createContext({
        headers: { authorization: `Bearer ${expectedToken}` },
      }),
    );
    expect(ok).toBe(true);
  });

  it('allows token from auth header when Bearer is absent', () => {
    const ok = guard.canActivate(
      createContext({
        headers: { [KEY_NAMES.AUTH]: expectedToken },
      }),
    );
    expect(ok).toBe(true);
  });

  it('accepts auth header when value is a single-element string array', () => {
    const ok = guard.canActivate(
      createContext({
        headers: { [KEY_NAMES.AUTH]: [expectedToken] },
      }),
    );
    expect(ok).toBe(true);
  });

  it('throws BusinessException when token is missing', () => {
    expect(() =>
      guard.canActivate(createContext({ headers: {} })),
    ).toThrow(BusinessException);

    try {
      guard.canActivate(createContext({ headers: {} }));
    } catch (e) {
      expect(e).toBeInstanceOf(BusinessException);
      const ex = e as BusinessException;
      expect(ex.getStatus()).toBe(API_HTTP_STATUS_CODES.UNAUTHORIZED);
      const body = ex.getResponse() as {
        error?: { message?: string; code?: string };
      };
      expect(body.error?.message).toBe(AUTH_ERROR_MESSAGES.MISSING_TOKEN);
    }
  });

  it('throws BusinessException when token is wrong', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          headers: { authorization: 'Bearer wrong' },
        }),
      ),
    ).toThrow(BusinessException);

    try {
      guard.canActivate(
        createContext({
          headers: { authorization: 'Bearer wrong' },
        }),
      );
    } catch (e) {
      const ex = e as BusinessException;
      const body = ex.getResponse() as {
        error?: { message?: string; code?: string };
      };
      expect(body.error?.message).toBe(AUTH_ERROR_MESSAGES.INVALID_TOKEN);
      expect(body.error?.code).toBe(API_ERROR_CODES.UNAUTHORIZED);
    }
  });

  it('treats non-string Authorization header as missing token', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          headers: { authorization: ['Bearer x'] as unknown as string },
        }),
      ),
    ).toThrow(BusinessException);
  });

  it('rejects Bearer with only whitespace after prefix', () => {
    expect(() =>
      guard.canActivate(
        createContext({
          headers: { authorization: 'Bearer   ' },
        }),
      ),
    ).toThrow(BusinessException);
  });
});
