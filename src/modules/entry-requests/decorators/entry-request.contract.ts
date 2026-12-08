import { applyDecorators } from '@nestjs/common';
import {
  ValidateBody,
  ValidateParams,
  ValidateResponse,
} from '@infrastructure/decorators/zod.decorators';
import {
  CreateEntryRequestResponseSchema,
  CreateEntryRequestSchema,
  EntryRequestArrayResponseSchema,
  EntryRequestIdParamSchema,
  EntryRequestIdsParamSchema,
  GetEntryRequestsByIdsResponseSchema,
} from '../dto/entry-request.schema';

/**
 * POST api/entry-request
 */
export function CreateEntryRequestContract() {
  return applyDecorators(
    ValidateBody(CreateEntryRequestSchema),
    ValidateResponse(CreateEntryRequestResponseSchema),
  );
}

/**
 * GET api/entry-request
 */
export function GetAllEntryRequestsContract() {
  return applyDecorators(ValidateResponse(EntryRequestArrayResponseSchema));
}

/**
 * GET api/entry-request/single/:id
 */
export function GetEntryRequestByIdContract() {
  return applyDecorators(
    ValidateParams(EntryRequestIdParamSchema),
    ValidateResponse(CreateEntryRequestResponseSchema),
  );
}

/**
 * GET api/entry-request/batch/:ids
 */
export function GetEntryRequestsByIdsContract() {
  return applyDecorators(
    ValidateParams(EntryRequestIdsParamSchema),
    ValidateResponse(GetEntryRequestsByIdsResponseSchema),
  );
}

/**
 * PATCH api/entry-request/:id
 */
export function UpdateEntryRequestContract() {
  return applyDecorators(ValidateResponse(CreateEntryRequestResponseSchema));
}

/**
 * DELETE api/entry-request/:id
 */
export function DeleteEntryRequestContract() {
  return applyDecorators(ValidateResponse(CreateEntryRequestResponseSchema));
}
