import { ErrorDefinition } from "@types&interfaces/errors.types";

/** Global API route prefix for all HTTP route paths (e.g. "api" → /api/...). */
export const API_ROUTE_PREFIX = 'api';

export const BEARER_PREFIX = /^Bearer\s+(.+)$/i;

export const API_PARAM_KEYS = {
  ID: 'id',
  IDS: 'ids',
  USER_NAME: 'userName',
  PHONE_NUMBER: 'phoneNumber',
  PHONE: 'phone',
  VEHICLE_NUMBER: 'vehicleNumber',
  VALUE: 'value',
} as const;

/** HTTP status codes */
export enum API_HTTP_STATUS_CODES {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
}

export enum API_ERROR_CODES {
  INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR",
  ENCRYPTION_ERROR = "ENCRYPTION_ERROR",
  VALIDATION_ERROR = "VALIDATION_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
  UNAUTHORIZED = "UNAUTHORIZED",
  PRISMA_ERROR = "PRISMA_ERROR",
  BAD_REQUEST = "BAD_REQUEST",
  FORBIDDEN = "FORBIDDEN",
  NOT_FOUND = "NOT_FOUND",
  CONFLICT = "CONFLICT",
}

export const SYSTEM_ERRORS: {
  INTERNAL_SERVER_ERROR: ErrorDefinition;
  ENCRYPTION_ERROR: ErrorDefinition;
  VALIDATION_ERROR: ErrorDefinition;
  UNKNOWN_ERROR: ErrorDefinition;
  BAD_REQUEST: ErrorDefinition;
  UNAUTHORIZED: ErrorDefinition;
  FORBIDDEN: ErrorDefinition;
  NOT_FOUND: ErrorDefinition;
} = {
  INTERNAL_SERVER_ERROR: {
    code: API_ERROR_CODES.INTERNAL_SERVER_ERROR,
    message: 'An unexpected internal server error occurred.',
    httpStatus: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
  },
  VALIDATION_ERROR: {
    code: API_ERROR_CODES.VALIDATION_ERROR,
    message: 'One or more validation errors occurred.',
    httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
  },
  UNKNOWN_ERROR: {
    code: API_ERROR_CODES.UNKNOWN_ERROR,
    message: 'An unknown error occurred.',
    httpStatus: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
  },
  ENCRYPTION_ERROR: {
    code: API_ERROR_CODES.ENCRYPTION_ERROR,
    message: 'An encryption error occurred.',
    httpStatus: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
  },
  BAD_REQUEST: {
    code: API_ERROR_CODES.BAD_REQUEST,
    message:
      'The request could not be understood or was missing required parameters.',
    httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
  },
  UNAUTHORIZED: {
    code: API_ERROR_CODES.UNAUTHORIZED,
    message:
      'Authentication is required and has failed or has not yet been provided.',
    httpStatus: API_HTTP_STATUS_CODES.UNAUTHORIZED,
  },
  FORBIDDEN: {
    code: API_ERROR_CODES.FORBIDDEN,
    message: 'You do not have permission to access this resource.',
    httpStatus: API_HTTP_STATUS_CODES.FORBIDDEN,
  },
  NOT_FOUND: {
    code: API_ERROR_CODES.NOT_FOUND,
    message: 'The requested resource was not found.',
    httpStatus: API_HTTP_STATUS_CODES.NOT_FOUND,
  },
};

export const AUTH_ERROR_MESSAGES = {
  INVALID_TOKEN: 'Invalid token',
  MISSING_TOKEN: 'Missing token',
} as const;

export const STATUS_CODE_ZERO = 0;

export const HTTP_RESPONSE_STATUS_CODE_MIN = 100;
export const HTTP_RESPONSE_STATUS_CODE_MAX = 599;