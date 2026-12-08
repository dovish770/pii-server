/// <reference types="jest" />
import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { IpAllowlistGuard } from '../ip-allow-list.guard';
import { CONFIG_KEYS, KEY_NAMES } from '@constants/general.constants';
import type { AppConfig } from '@types&interfaces/config.types';

function createContext(request: Partial<Request>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => request as Request,
    }),
  } as ExecutionContext;
}

describe('IpAllowlistGuard', () => {
  it('allows all traffic when ALLOWED_IP is unset', () => {
    const get = jest.fn().mockReturnValue(undefined);
    const guard = new IpAllowlistGuard(
      { get } as unknown as ConfigService<AppConfig>,
    );
    const ok = guard.canActivate(
      createContext({
        ip: '203.0.113.9',
        headers: {},
        socket: {} as Request['socket'],
      }),
    );
    expect(ok).toBe(true);
    expect(get).toHaveBeenCalledWith(CONFIG_KEYS.ALLOWED_IP);
  });

  it('allows all traffic when ALLOWED_IP is blank', () => {
    const guard = new IpAllowlistGuard({
      get: () => '   ',
    } as unknown as ConfigService<AppConfig>);
    expect(
      guard.canActivate(
        createContext({ ip: 'any', headers: {}, socket: {} as Request['socket'] }),
      ),
    ).toBe(true);
  });

  it('allows when client IP matches allowed IP (request.ip)', () => {
    const guard = new IpAllowlistGuard({
      get: () => '10.0.0.1',
    } as unknown as ConfigService<AppConfig>);
    expect(
      guard.canActivate(
        createContext({
          ip: '10.0.0.1',
          headers: {},
          socket: { remoteAddress: '10.0.0.2' } as Request['socket'],
        }),
      ),
    ).toBe(true);
  });

  it('uses first x-forwarded-for entry when present', () => {
    const guard = new IpAllowlistGuard({
      get: () => '198.51.100.2',
    } as unknown as ConfigService<AppConfig>);
    expect(
      guard.canActivate(
        createContext({
          ip: '127.0.0.1',
          headers: {
            [KEY_NAMES.X_FORWARDED_FOR]: '198.51.100.2, 198.51.100.10',
          },
          socket: {} as Request['socket'],
        }),
      ),
    ).toBe(true);
  });

  it('denies when IP does not match', () => {
    const guard = new IpAllowlistGuard({
      get: () => '10.0.0.1',
    } as unknown as ConfigService<AppConfig>);
    expect(
      guard.canActivate(
        createContext({
          ip: '10.0.0.2',
          headers: {},
          socket: {} as Request['socket'],
        }),
      ),
    ).toBe(false);
  });

  it('denies when IP cannot be determined but allowlist is set', () => {
    const guard = new IpAllowlistGuard({
      get: () => '10.0.0.1',
    } as unknown as ConfigService<AppConfig>);
    expect(
      guard.canActivate(
        createContext({
          ip: undefined,
          headers: {},
          socket: {} as Request['socket'],
        }),
      ),
    ).toBe(false);
  });
});
