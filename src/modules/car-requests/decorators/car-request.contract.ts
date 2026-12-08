import { applyDecorators } from '@nestjs/common';
import {
  ValidateBody,
  ValidateParams,
  ValidateResponse,
} from '@infrastructure/decorators/zod.decorators';
import {
  CarRequestArrayResponseSchema,
  CarRequestIdParamSchema,
  CarRequestIdsParamSchema,
  CreateCarRequestResponseSchema,
  CreateCarRequestSchema,
  GetCarRequestsByIdsResponseSchema,
  UpsertCarRequestsBulkInputSchema,
  UpsertCarRequestsBulkResponseSchema,
} from '../dto/car-request.schema';

/**
 * POST api/car-request
 */
export function CreateCarRequestContract() {
  return applyDecorators(
    ValidateBody(CreateCarRequestSchema),
    ValidateResponse(CreateCarRequestResponseSchema),
  );
}

/**
 * POST api/car-request/upsert
 */
export function UpsertCarRequestsBulkContract() {
  return applyDecorators(
    ValidateBody(UpsertCarRequestsBulkInputSchema),
    ValidateResponse(UpsertCarRequestsBulkResponseSchema),
  );
}

/**
 * GET api/car-request
 */
export function GetAllCarRequestsContract() {
  return applyDecorators(ValidateResponse(CarRequestArrayResponseSchema));
}

/**
 * GET api/car-request/single/:id
 */
export function GetCarRequestByIdContract() {
  return applyDecorators(
    ValidateParams(CarRequestIdParamSchema),
    ValidateResponse(CreateCarRequestResponseSchema),
  );
}

/**
 * GET api/car-request/batch/:ids
 */
export function GetCarRequestsByIdsContract() {
  return applyDecorators(
    ValidateParams(CarRequestIdsParamSchema),
    ValidateResponse(GetCarRequestsByIdsResponseSchema),
  );
}

/**
 * PATCH api/car-request/:id
 */
export function UpdateCarRequestContract() {
  return applyDecorators(ValidateResponse(CreateCarRequestResponseSchema));
}

/**
 * DELETE api/car-request/:id
 */
export function DeleteCarRequestContract() {
  return applyDecorators(ValidateResponse(CreateCarRequestResponseSchema));
}
