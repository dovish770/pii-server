import { PRISMA_ERROR_CODES } from "@constants/prisma.constants";

export type PrismaErrorCode = (typeof PRISMA_ERROR_CODES)[keyof typeof PRISMA_ERROR_CODES];
