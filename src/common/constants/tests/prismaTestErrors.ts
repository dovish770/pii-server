import { Prisma } from '@generatedClient';
import { PRISMA_ERROR_CODES } from '@constants/prisma.constants';

export function createUniqueConstraintPrismaError(
  code: string = PRISMA_ERROR_CODES.UNIQUE_CONSTRAINT_VIOLATION,
  meta?: Record<string, unknown>,
): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code,
    clientVersion: 'jest',
    meta,
  });
}
