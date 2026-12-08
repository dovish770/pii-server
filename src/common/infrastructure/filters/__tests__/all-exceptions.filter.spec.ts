/// <reference types="jest" />
import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AllExceptionsFilter } from '../all-exceptions.filter';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import {
  API_ERROR_CODES,
  API_HTTP_STATUS_CODES,
  SYSTEM_ERRORS,
} from '@constants/api.constants';

function createHost(
  request: Partial<Request>,
  response: Pick<Response, 'status' | 'json'>,
): ArgumentsHost {
  return {
    switchToHttp: () => ({
      getResponse: () => response as Response,
      getRequest: () => request as Request,
    }),
  } as ArgumentsHost;
}

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    errorSpy = jest.spyOn(AppLogger, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns BusinessException payload and status', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const exception = new BusinessException({
      code: API_ERROR_CODES.VALIDATION_ERROR,
      message: 'field invalid',
      httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
      details: { issues: [{ path: ['id'] }] },
    });

    filter.catch(
      exception,
      createHost(
        { url: '/api/x', method: 'POST' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(statusSpy).toHaveBeenCalledWith(API_HTTP_STATUS_CODES.BAD_REQUEST);
    expect(jsonSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: API_ERROR_CODES.VALIDATION_ERROR,
          message: 'field invalid',
          details: { issues: [{ path: ['id'] }] },
        }),
      }),
    );
  });

  it('coerces HttpException with status 0 to 500', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const exception = new HttpException('bad', 0);

    filter.catch(
      exception,
      createHost(
        { url: '/api/bad', method: 'GET' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(statusSpy).toHaveBeenCalledWith(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
  });

  it('coerces HttpException with status outside 100–599 to 500', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const exception = new HttpException('bad', 999);

    filter.catch(
      exception,
      createHost(
        { url: '/api/range', method: 'GET' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(statusSpy).toHaveBeenCalledWith(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
  });

  it('maps HttpException to system definition by status', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const exception = new HttpException('gone', HttpStatus.NOT_FOUND);

    filter.catch(
      exception,
      createHost(
        { url: '/api/r', method: 'GET' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(statusSpy).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(jsonSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: SYSTEM_ERRORS.NOT_FOUND.code,
          message: SYSTEM_ERRORS.NOT_FOUND.message,
        }),
      }),
    );
  });

  it('treats non-HttpException as internal server error with 500 status', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const exception = new Error('unexpected');

    filter.catch(
      exception,
      createHost(
        { url: '/api/q', method: 'PUT' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(statusSpy).toHaveBeenCalledWith(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
    expect(jsonSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          code: SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.code,
        }),
      }),
    );
  });

  it('logs with AppLogger.error including request context', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();

    filter.catch(
      new Error('x'),
      createHost(
        { url: '/path/0501234567', route: { path: '/path/:phoneNumber' }, method: 'DELETE' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(errorSpy).toHaveBeenCalledWith(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.message,
      expect.objectContaining({
        path: '/path/:phoneNumber',
        method: 'DELETE',
        errorCode: SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.code,
      }),
    );
  });

  it('parses stack when present on the error', () => {
    const statusSpy = jest.fn().mockReturnThis();
    const jsonSpy = jest.fn();
    const err = new Error('with stack');
    err.stack =
      'Error: with stack\n    at myFn (/app/src/file.ts:12:34)\n    at next';

    filter.catch(
      err,
      createHost(
        { url: '/', method: 'GET' },
        { status: statusSpy, json: jsonSpy },
      ),
    );

    expect(errorSpy).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        file: '/app/src/file.ts',
        function: 'myFn',
        line: 12,
      }),
    );
  });
});
