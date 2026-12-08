/// <reference types="jest" />
import { HttpStatus } from '@nestjs/common';
import { Prisma } from '@generatedClient';
import {
  coerceHttpResponseStatus,
  extractErrorMessage,
  extractZodDetails,
  handlePrismaError,
  handleZodError,
  mapHttpStatusToErrorDefinition,
  parseErrorStack,
} from '../errors.util';
import { BusinessException } from '../../infrastructure/exceptions/business-exception.class';
import { PRISMA_ERROR_CODES } from '@constants/prisma.constants';
import {
  API_ERROR_CODES,
  API_HTTP_STATUS_CODES,
  SYSTEM_ERRORS,
} from '@constants/api.constants';

describe('parseErrorStack', () => {
  it('returns empty object when stack is missing', () => {
    expect(parseErrorStack(undefined)).toEqual({});
  });

  it('returns parsed location when a stack line matches', () => {
    const stack = 'Error: x\n    at foo (/srv/app.ts:42:10)';
    expect(parseErrorStack(stack)).toEqual({
      file: '/srv/app.ts',
      function: 'foo',
      line: 42,
    });
  });

  it('returns empty object when no line matches', () => {
    expect(parseErrorStack('not a real stack')).toEqual({});
  });
});

describe('mapHttpStatusToErrorDefinition', () => {
  it.each([
    [HttpStatus.BAD_REQUEST, SYSTEM_ERRORS.BAD_REQUEST],
    [HttpStatus.UNAUTHORIZED, SYSTEM_ERRORS.UNAUTHORIZED],
    [HttpStatus.FORBIDDEN, SYSTEM_ERRORS.FORBIDDEN],
    [HttpStatus.NOT_FOUND, SYSTEM_ERRORS.NOT_FOUND],
    [HttpStatus.UNPROCESSABLE_ENTITY, SYSTEM_ERRORS.VALIDATION_ERROR],
  ])('maps %i to the matching system error', (status, expected) => {
    expect(mapHttpStatusToErrorDefinition(status)).toEqual(expected);
  });

  it('maps unknown statuses to internal server error', () => {
    expect(mapHttpStatusToErrorDefinition(418)).toEqual(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR,
    );
  });
});

describe('coerceHttpResponseStatus', () => {
  it.each([100, 200, 404, 500, 599])('returns %i unchanged', (status) => {
    expect(coerceHttpResponseStatus(status)).toBe(status);
  });

  it.each([99, 600, 0, NaN])(
    'returns internal server error for invalid %p',
    (status) => {
      expect(coerceHttpResponseStatus(status)).toBe(
        SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
      );
    },
  );

  it('rejects non-integer numbers', () => {
    expect(coerceHttpResponseStatus(200.5)).toBe(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
  });

  it('rejects non-number types', () => {
    expect(coerceHttpResponseStatus('404')).toBe(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
    expect(coerceHttpResponseStatus(undefined)).toBe(
      SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus,
    );
  });
});

describe('extractZodDetails', () => {
  it('returns null when issues are missing', () => {
    expect(extractZodDetails({})).toBeNull();
    expect(extractZodDetails({ issues: 'nope' })).toBeNull();
  });

  it('wraps Zod issues in a details object', () => {
    const issues = [{ path: ['id'], message: 'invalid' }];
    expect(extractZodDetails({ issues })).toEqual({ details: issues });
  });
});

describe('handleZodError', () => {
  it('throws BusinessException with validation error and Zod details', () => {
    const issues = [{ path: ['name'], message: 'required' }];
    try {
      handleZodError({ issues });
      throw new Error('expected throw');
    } catch (e) {
      expect(e).toBeInstanceOf(BusinessException);
      const ex = e as BusinessException;
      expect(ex.getStatus()).toBe(API_HTTP_STATUS_CODES.BAD_REQUEST);
      const body = ex.getResponse() as {
        error?: { details?: { details?: unknown[] } };
      };
      expect(body.error?.details).toEqual({ details: issues });
    }
  });

  it('throws without details when Zod shape has no issues', () => {
    try {
      handleZodError(new Error('not zod'));
      throw new Error('expected throw');
    } catch (e) {
      expect(e).toBeInstanceOf(BusinessException);
      const ex = e as BusinessException;
      const body = ex.getResponse() as { error?: { details?: unknown } };
      expect(body.error?.details).toBeUndefined();
    }
  });
});

describe('handlePrismaError', () => {
  it('maps unique constraint to BusinessException', () => {
    const err = new Prisma.PrismaClientKnownRequestError('dup', {
      code: PRISMA_ERROR_CODES.UNIQUE_CONSTRAINT_VIOLATION,
      clientVersion: 'test',
      meta: {},
    });

    expect(() => handlePrismaError(err)).toThrow(BusinessException);
    try {
      handlePrismaError(err);
    } catch (e) {
      const ex = e as BusinessException;
      expect(ex.getStatus()).toBe(API_HTTP_STATUS_CODES.BAD_REQUEST);
      const body = ex.getResponse() as { error?: { code?: string } };
      expect(body.error?.code).toBe(API_ERROR_CODES.PRISMA_ERROR);
    }
  });

  it('rethrows plain Error instances', () => {
    const err = new Error('plain');
    expect(() => handlePrismaError(err)).toThrow(err);
  });
});

describe('extractErrorMessage', () => {
  it('returns the BusinessException error message', () => {
    const err = new BusinessException({
      code: API_ERROR_CODES.PRISMA_ERROR,
      message: 'unique constraint violated on phone_number_hash',
      httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
    });
    expect(extractErrorMessage(err)).toBe(
      'unique constraint violated on phone_number_hash',
    );
  });

  it('returns the message of a plain Error', () => {
    expect(extractErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('stringifies non-Error values', () => {
    expect(extractErrorMessage('just a string')).toBe('just a string');
    expect(extractErrorMessage(undefined)).toBe('undefined');
  });
});
