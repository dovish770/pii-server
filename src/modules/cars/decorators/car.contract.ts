import { applyDecorators } from '@nestjs/common';
import { ValidateBody, ValidateParams, ValidateResponse } from '@infrastructure/decorators/zod.decorators';
import {
  CreateCarInputSchema,
  CreateCarResponseSchema,
  CarsArrayResponseSchema,
  CarIdParamSchema,
  CarVehicleNumberParamSchema,
  CarByNumberResponseSchema,
  UpsertCarsBulkInputSchema,
  UpsertCarsBulkResponseSchema,
  CarIdsParamSchema,
  GetCarsByIdsResponseSchema,
} from '../dto/car.schema';


/**
 * POST /api/car
 */
export function CreateCarContract() {
    return applyDecorators(
        ValidateBody(CreateCarInputSchema),
        ValidateResponse(CreateCarResponseSchema),
    );
}

/**
 * POST api/car/upsert
 */
export function UpsertCarsBulkContract() {
    return applyDecorators(
        ValidateBody(UpsertCarsBulkInputSchema),
        ValidateResponse(UpsertCarsBulkResponseSchema),
    );
}

/**
 * GET api/car
 */
export function GetCarsContract() {
    return applyDecorators(
        ValidateResponse(CarsArrayResponseSchema),
    );
}


/**
 * GET api/car/number/:vehicleNumber
 */
export function GetCarByVehicleNumberContract() {
    return applyDecorators(
        ValidateParams(CarVehicleNumberParamSchema),
        ValidateResponse(CarByNumberResponseSchema),
    );
}


/**
 * GET api/car/:id
 */
export function GetCarByIdContract() {
  return applyDecorators(
    ValidateParams(CarIdParamSchema),
    ValidateResponse(CarByNumberResponseSchema),
  );
}

/**
 * PATCH api/car/:id
 */
export function UpdateCarContract() {
  return applyDecorators(ValidateResponse(CreateCarResponseSchema));
}

/**
 * DELETE api/car/:id
 */
export function DeleteCarContract() {
  return applyDecorators(
    ValidateParams(CarIdParamSchema),
    ValidateResponse(CreateCarResponseSchema),
  );
}

/**
 * GET api/car/batch/:ids
 */
export function GetCarsByIdsContract() {
  return applyDecorators(
    ValidateParams(CarIdsParamSchema),
    ValidateResponse(GetCarsByIdsResponseSchema),
  );
}
