import { z } from "zod";
import { CarsSchema } from "@generatedZod";
import { MESSAGES } from "@constants/general.constants";
import { CAR_UPSERT_BULK_RESPONSE_KEYS } from "@constants/modules/car.constants";
import {
    GET_BY_IDS_RESPONSE_KEYS,
    UNFOUND_REQUEST_REASON_VALUES,
} from "@constants/modules/request-batch.constants";

/**
 * =========================================================
 * Shared Base Schema (Safe Exposure)
 * =========================================================
 */
export const CarBaseSchema =
    CarsSchema.omit({
        vehicle_number_hash: true,
    });

export type CarBaseDto = z.infer<typeof CarBaseSchema>;


/**
 * =========================================================
 * POST /api/car
 * =========================================================
 */

/**
 * POST /api/car
 * Input (Request Body)
 */
export const CreateCarInputSchema = CarsSchema.pick({
    id: true,
    vehicle_number: true,
});

export type CreateCarInputDto = z.infer<typeof CreateCarInputSchema>;

/**
 * POST /api/car
 * Response
 */
export const CreateCarResponseSchema = CarBaseSchema;

export type CreateCarResponseDto = z.infer<typeof CreateCarResponseSchema>;


/**
 * =========================================================
 * POST /api/car/upsert
 * =========================================================
 */

/**
 * POST /api/car/upsert
 * Input (Request Body) — array of cars to create or update by id.
 */
export const UpsertCarsBulkInputSchema = CreateCarInputSchema.array();

export type UpsertCarsBulkInputDto = z.infer<typeof UpsertCarsBulkInputSchema>;


/** Why a single item failed to upsert (`POST car/upsert` response `failedCars[]`). */
export const UpsertCarFailureSchema = z.object({
    id: z.string(),
    error: z.string(),
});

export type UpsertCarFailureDto = z.infer<typeof UpsertCarFailureSchema>;


/**
 * POST /api/car/upsert
 * Response — counts only; successful cars are not echoed back, just how many
 * succeeded/failed, plus the id + error reason for each failed item.
 */
export const UpsertCarsBulkResponseSchema = z.object({
    [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: z.number().int().nonnegative(),
    [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: z.number().int().nonnegative(),
    [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: UpsertCarFailureSchema.array(),
});

export type UpsertCarsBulkResponseDto = z.infer<typeof UpsertCarsBulkResponseSchema>;


/**
 * =========================================================
 * api/car
 * =========================================================
 */

/**
 * GET api/car
 * Response (Array)
 */
export const CarsArrayResponseSchema = CarBaseSchema.array();

export type CarsArrayResponseDto = z.infer<typeof CarsArrayResponseSchema>;


/**
 * =========================================================
 * api/car/number/:vehicleNumber
 * =========================================================
 */

/**
 * GET api/car/number/:vehicleNumber
 * Params
 */
export const CarVehicleNumberParamSchema = CarsSchema.shape.vehicle_number;

export type CarVehicleNumberParamDto = z.infer<typeof CarVehicleNumberParamSchema>;


/**
 * GET api/car/number/:vehicleNumber
 * Response
 */
export const CarByNumberResponseSchema = CarBaseSchema;

export type CarByNumberResponseDto = z.infer<typeof CarByNumberResponseSchema>;


/**
 * =========================================================
 * PATCH /api/car/:id
 * =========================================================
 */
export const CarIdParamSchema = CarsSchema.shape.id;

export const UpdateCarInputSchema = CreateCarInputSchema.omit({ id: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: MESSAGES.UPDATE_AT_LEAST_ONE_FIELD },
  );

export type UpdateCarInputDto = z.infer<typeof UpdateCarInputSchema>;


/**
 * =========================================================
 * api/car/batch/:ids
 * =========================================================
 */

/**
 * GET api/car/batch/:ids
 * Params: comma-separated raw ID tokens. Per-token format is not validated here — use
 * {@link CarIdParamSchema} in the service for partial success.
 */
export const CarIdsParamSchema = z.string();

export type CarIdsParamDto = z.infer<typeof CarIdsParamSchema>;

/** Why a requested ID was not included in `found`. */
export const UnfoundCarReasonSchema = z.enum(UNFOUND_REQUEST_REASON_VALUES);

export const UnfoundCarEntrySchema = z.object({
    id: z.string(),
    reason: UnfoundCarReasonSchema,
});

export type UnfoundCarEntryDto = z.infer<typeof UnfoundCarEntrySchema>;

/**
 * Partial success: located cars plus per-token invalid/missing IDs. An array rather
 * than a record keyed by id, since response keys are camelCased app-wide and arbitrary
 * ids (e.g. containing hyphens/underscores) would otherwise be corrupted.
 */
export const GetManyCarsByIdsResponseSchema = z.object({
    [GET_BY_IDS_RESPONSE_KEYS.FOUND]: CarBaseSchema.array(),
    [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: z.array(UnfoundCarEntrySchema),
});

export type GetManyCarsByIdsResponseDto = z.infer<typeof GetManyCarsByIdsResponseSchema>;

/**
 * 200 when at least one id matches: either a **plain array** (if every token resolved) or
 * **partial** `{ found, unfound }`. When nothing resolves the handler returns 404; see
 * `CAR_ERRORS.BATCH_NO_CARS_RESOLVED`.
 */
export const GetCarsByIdsResponseSchema = z.union([
    CarBaseSchema.array(),
    GetManyCarsByIdsResponseSchema,
]);

export type GetCarsByIdsResponseDto = z.infer<typeof GetCarsByIdsResponseSchema>;