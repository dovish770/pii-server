export const PRISMA_ERROR_CODES = {
  UNIQUE_CONSTRAINT_VIOLATION: 'P2002',
  RECORD_NOT_FOUND: 'P2025',
  UNKNOWN_PRISMA_ERROR: 'UNKNOWN_PRISMA_ERROR',
} as const;

export const PRISMA_ERROR_MESSAGES = {
  UNIQUE_CONSTRAINT_VIOLATION: 'Duplicate value found for field:',
  UNIQUE_CONSTRAINT_VIOLATION_NO_FIELDS: 'Duplicate value found',
  RECORD_NOT_FOUND: 'Record not found',
  UNKNOWN_PRISMA_ERROR: 'Unknown Prisma error',
} as const;
