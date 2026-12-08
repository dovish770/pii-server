import { PRISMA_ERROR_CODES, PRISMA_ERROR_MESSAGES } from "@constants/prisma.constants";
import { STACK_LINE_REGEX } from "@constants/general.constants";
import { BusinessErrorResponse, DriverError, ErrorDefinition, ParsedStackLocation } from "@types&interfaces/errors.types";
import {
  API_ERROR_CODES,
  API_HTTP_STATUS_CODES,
  HTTP_RESPONSE_STATUS_CODE_MAX,
  HTTP_RESPONSE_STATUS_CODE_MIN,
  SYSTEM_ERRORS,
} from "@constants/api.constants";
import { Prisma } from "@generatedClient";
import { BusinessException } from "../infrastructure/exceptions/business-exception.class";
import { HttpStatus } from "@nestjs/common";
import { stripHashFieldSuffixForDisplay } from "@utils/general.util";

export function parseErrorStack(stack?: string): ParsedStackLocation {
  if (!stack) {
    return {};
  }

  const lines = stack.split('\n');

  for (const line of lines) {
    const match = STACK_LINE_REGEX.exec(line);

    if (match?.groups) {
      const { functionName, filePath, lineNumber } = match.groups;

      return {
        file: filePath,
        function: functionName,
        line: Number.parseInt(lineNumber, 10),
      };
    }
  }

  return {};
}

export function extractConstraintFields(error: DriverError): string {
  const fields = error?.driverAdapterError?.cause?.constraint?.fields;
  const message = fields
    ? `${PRISMA_ERROR_MESSAGES.UNIQUE_CONSTRAINT_VIOLATION} ${fields
        .map((f) => stripHashFieldSuffixForDisplay(f))
        .join(', ')}`
    : PRISMA_ERROR_MESSAGES.UNIQUE_CONSTRAINT_VIOLATION_NO_FIELDS;
  return message;
}

export function handlePrismaError(error: unknown): never {
  const code = API_ERROR_CODES.PRISMA_ERROR;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const details = error.meta;

    switch (error.code) {
      case PRISMA_ERROR_CODES.UNIQUE_CONSTRAINT_VIOLATION: {
        const message = extractConstraintFields(error.meta as DriverError);
        throw new BusinessException({
          code,
          message,
          httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
          details,
        });
      }
      case PRISMA_ERROR_CODES.RECORD_NOT_FOUND:
        throw new BusinessException({
          code,
          message: PRISMA_ERROR_MESSAGES.RECORD_NOT_FOUND,
          httpStatus: API_HTTP_STATUS_CODES.NOT_FOUND,
          details,
        });
      default:
        throw new BusinessException({
          code,
          message: error.message,
          httpStatus: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
          details,
        });
    }
  }

  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    throw new BusinessException({
      code,
      message: PRISMA_ERROR_MESSAGES.UNKNOWN_PRISMA_ERROR,
      httpStatus: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
    });
  }

  const err = error instanceof Error ? error : new Error(String(error));
  throw err;
}

export function mapHttpStatusToErrorDefinition(status: number,): ErrorDefinition {
  const code = status as HttpStatus;
  switch (code) {
    case HttpStatus.BAD_REQUEST:
      return SYSTEM_ERRORS.BAD_REQUEST;
    case HttpStatus.UNAUTHORIZED:
      return SYSTEM_ERRORS.UNAUTHORIZED;
    case HttpStatus.FORBIDDEN:
      return SYSTEM_ERRORS.FORBIDDEN;
    case HttpStatus.NOT_FOUND:
      return SYSTEM_ERRORS.NOT_FOUND;
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return SYSTEM_ERRORS.VALIDATION_ERROR;
    default:
      return SYSTEM_ERRORS.INTERNAL_SERVER_ERROR;
  }
}

export function coerceHttpResponseStatus(status: unknown): number {
  if (
    typeof status === 'number' &&
    Number.isInteger(status) &&
    status >= HTTP_RESPONSE_STATUS_CODE_MIN &&
    status <= HTTP_RESPONSE_STATUS_CODE_MAX
  ) {
    return status;
  }
  return SYSTEM_ERRORS.INTERNAL_SERVER_ERROR.httpStatus;
}

export function handleZodError(exception: unknown): never {
  const { code, message, httpStatus } = SYSTEM_ERRORS.VALIDATION_ERROR;
  const details = extractZodDetails(exception);
  throw new BusinessException({
    code,
    message,
    details: details ?? undefined,
    httpStatus,
  });
}

export function extractZodDetails(exception: unknown): Record<string, unknown> | null {
  const maybeZod = exception as { issues?: unknown[] } | null;

  if (!maybeZod?.issues || !Array.isArray(maybeZod.issues)) {
    return null;
  }
  const details = maybeZod.issues;
  return { details };
}

export function handleEncryptionError(error: unknown): never {
  const { code, message, httpStatus } = SYSTEM_ERRORS.ENCRYPTION_ERROR;
  const err = error instanceof Error ? error : new Error(String(error));
  throw new BusinessException({
    code,
    message,
    httpStatus,
    details: {
      name: err.name,
      error: err.message,
    },
  });
}

/**
 * Best-effort human-readable message for a caught error, for reporting per-item
 * failures (e.g. bulk upsert) without rethrowing. Prefers the BusinessException's
 * own message (same `getResponse().error.message` shape AllExceptionsFilter reads).
 */
export function extractErrorMessage(error: unknown): string {
  if (error instanceof BusinessException) {
    const response = error.getResponse() as BusinessErrorResponse;
    return response.error?.message ?? error.message;
  }
  return error instanceof Error ? error.message : String(error);
}
