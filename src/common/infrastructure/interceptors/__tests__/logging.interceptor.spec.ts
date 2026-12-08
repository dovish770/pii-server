/// <reference types="jest" />
import { CallHandler, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import type { Request, Response } from 'express';
import { LoggingInterceptor } from '../logging.interceptor';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { MESSAGES } from '@constants/general.constants';
import { STATUS_CODE_ZERO } from '@constants/api.constants';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let httpSpy: jest.SpyInstance;

  beforeEach(() => {
    interceptor = new LoggingInterceptor();
    httpSpy = jest.spyOn(AppLogger, 'http').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function createContext(
    request: Partial<Request>,
    response: Partial<Response>,
  ): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => request as Request,
        getResponse: () => response as Response,
      }),
    } as ExecutionContext;
  }

  it('logs successful responses with status from the response object', (done) => {
    const response = { statusCode: HttpStatus.CREATED };
    const next: CallHandler = {
      handle: () => of({ id: 1 }),
    };

    interceptor
      .intercept(
        createContext(
          { method: 'POST', url: '/api/x/0501234567', route: { path: '/api/x/:phoneNumber' }, body: { a: 1 } },
          response,
        ),
        next,
      )
      .subscribe({
        complete: () => {
          expect(httpSpy).toHaveBeenCalledWith(
            MESSAGES.HTTP_REQUEST_COMPLETED_MESSAGE,
            expect.objectContaining({
              success: true,
              method: 'POST',
              path: '/api/x/:phoneNumber',
              statusCode: HttpStatus.CREATED,
            }),
          );
          done();
        },
      });
  });

  it('does not log request or response bodies', (done) => {
    const next: CallHandler = {
      handle: () => of({ id: 1, phone_number: '0501234567' }),
    };

    interceptor
      .intercept(
        createContext(
          { method: 'POST', url: '/api/x', route: { path: '/api/x' }, body: { phone_number: '0501234567' } },
          { statusCode: HttpStatus.CREATED },
        ),
        next,
      )
      .subscribe({
        complete: () => {
          const calls = httpSpy.mock.calls as unknown as [string, Record<string, unknown>][];
          const payload = calls[0][1];
          expect(payload).not.toHaveProperty('requestBody');
          expect(payload).not.toHaveProperty('responseBody');
          expect(JSON.stringify(payload)).not.toContain('0501234567');
          done();
        },
      });
  });

  it('uses zero status when response has no statusCode on success path', (done) => {
    const next: CallHandler = { handle: () => of(null) };

    interceptor
      .intercept(
        createContext({ method: 'GET', url: '/', body: {} }, {}),
        next,
      )
      .subscribe({
        complete: () => {
          expect(httpSpy).toHaveBeenCalledWith(
            MESSAGES.HTTP_REQUEST_COMPLETED_MESSAGE,
            expect.objectContaining({
              success: true,
              statusCode: STATUS_CODE_ZERO,
            }),
          );
          done();
        },
      });
  });

  it('logs HttpException failures with exception status', (done) => {
    const next: CallHandler = {
      handle: () => throwError(() => new HttpException('nope', HttpStatus.CONFLICT)),
    };

    interceptor
      .intercept(
        createContext({ method: 'DELETE', url: '/api/y', body: undefined }, {}),
        next,
      )
      .subscribe({
        error: () => {
          expect(httpSpy).toHaveBeenCalledWith(
            MESSAGES.HTTP_REQUEST_COMPLETED_MESSAGE,
            expect.objectContaining({
              success: false,
              statusCode: HttpStatus.CONFLICT,
            }),
          );
          done();
        },
      });
  });

  it('logs non-HttpException failures with status zero', (done) => {
    const next: CallHandler = {
      handle: () => throwError(() => new Error('boom')),
    };

    interceptor
      .intercept(
        createContext({ method: 'GET', url: '/api/z', body: {} }, {}),
        next,
      )
      .subscribe({
        error: () => {
          expect(httpSpy).toHaveBeenCalledWith(
            MESSAGES.HTTP_REQUEST_COMPLETED_MESSAGE,
            expect.objectContaining({
              success: false,
              statusCode: STATUS_CODE_ZERO,
            }),
          );
          done();
        },
      });
  });
});
