import { z } from "zod";
import { CarsRequestsSchema } from "@generatedZod";
import { MESSAGES } from "@constants/general.constants";
import { CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS } from "@constants/modules/car-request.constants";
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_ID_FORMAT,
  UNFOUND_REQUEST_REASON_VALUES,
} from "@constants/modules/request-batch.constants";

export type { UnfoundRequestReason } from "@constants/modules/request-batch.constants";

/**
 * Car request primary key format
 */
export const CarRequestIdParamSchema = z
  .string()
  .min(1)
  .max(REQUEST_ID_FORMAT.MAX_LENGTH)
  .regex(REQUEST_ID_FORMAT.PATTERN, { message: REQUEST_ID_FORMAT.ZOD_MESSAGE });

/**
 * Every `cars_requests` column except the id. All of them are nullable in the DB,
 * so all of them are optional in the API.
 */
export const CarRequestDetailsSchema = CarsRequestsSchema.omit({
  id: true,
}).partial();

export type CarRequestDetailsDto = z.infer<typeof CarRequestDetailsSchema>;


/**
 * =========================================================
 * api/car-request
 * =========================================================
 */

/**
 * POST api/car-request
 * Input (Request Body)
 */
export const CreateCarRequestSchema = z
  .object({ id: CarRequestIdParamSchema })
  .merge(CarRequestDetailsSchema);

export type CreateCarRequestDto = z.infer<typeof CreateCarRequestSchema>;

/**
 * POST api/car-request
 * Response — the stored row, so POST and GET return the same shape.
 */
export const CreateCarRequestResponseSchema = CreateCarRequestSchema;

export type CreateCarRequestResponseDto = z.infer<typeof CreateCarRequestResponseSchema>;

/**
 * GET api/car-request
 * Response (Array)
 */
export const CarRequestArrayResponseSchema = CreateCarRequestResponseSchema.array();

export type CarRequestArrayResponseDto = z.infer<typeof CarRequestArrayResponseSchema>;


/**
 * =========================================================
 * POST api/car-request/upsert
 * =========================================================
 */

/**
 * POST api/car-request/upsert
 * Input (Request Body) — array of car requests to create or update by id.
 */
export const UpsertCarRequestsBulkInputSchema = CreateCarRequestSchema.array();

export type UpsertCarRequestsBulkInputDto = z.infer<typeof UpsertCarRequestsBulkInputSchema>;

/** Why a single item failed to upsert (`POST car-request/upsert` response `failedCarRequests[]`). */
export const UpsertCarRequestFailureSchema = z.object({
  id: z.string(),
  error: z.string(),
});

export type UpsertCarRequestFailureDto = z.infer<typeof UpsertCarRequestFailureSchema>;

/**
 * POST api/car-request/upsert
 * Response — counts only; successful rows are not echoed back, just how many
 * succeeded/failed, plus the id + error reason for each failed item.
 */
export const UpsertCarRequestsBulkResponseSchema = z.object({
  [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: z.number().int().nonnegative(),
  [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: z.number().int().nonnegative(),
  [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]:
    UpsertCarRequestFailureSchema.array(),
});

export type UpsertCarRequestsBulkResponseDto = z.infer<typeof UpsertCarRequestsBulkResponseSchema>;


/**
 * =========================================================
 * PATCH api/car-request/:id
 * =========================================================
 */
export const UpdateCarRequestInputSchema = CarRequestDetailsSchema.refine(
  (data) =>
    Object.keys(data as object).some(
      (key) => (data as Record<string, unknown>)[key] !== undefined,
    ),
  { message: MESSAGES.UPDATE_AT_LEAST_ONE_FIELD },
);

export type UpdateCarRequestInputDto = z.infer<typeof UpdateCarRequestInputSchema>;


/**
 * =========================================================
 * GET api/car-request/batch/:ids
 * =========================================================
 */

/**
 * Params: comma-separated raw ID tokens. Per-token format is not validated here — use
 * {@link CarRequestIdParamSchema} in the service for partial success.
 */
export const CarRequestIdsParamSchema = z.string();

export type CarRequestIdsParamDto = z.infer<typeof CarRequestIdsParamSchema>;

/** Why a requested ID was not included in `found`. */
export const UnfoundCarRequestReasonSchema = z.enum(UNFOUND_REQUEST_REASON_VALUES);

export const UnfoundCarRequestEntrySchema = z.object({
  id: z.string(),
  reason: UnfoundCarRequestReasonSchema,
});

export type UnfoundCarRequestEntryDto = z.infer<typeof UnfoundCarRequestEntrySchema>;

/** Partial success: located rows plus per-token invalid/missing IDs. */
export const GetManyCarRequestsByIdsResponseSchema = z.object({
  [GET_BY_IDS_RESPONSE_KEYS.FOUND]: CreateCarRequestResponseSchema.array(),
  [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: z.array(UnfoundCarRequestEntrySchema),
});

export type GetManyCarRequestsByIdsResponseDto = z.infer<typeof GetManyCarRequestsByIdsResponseSchema>;

/**
 * 200 when at least one id matches: either a **plain array** (if every token resolved) or
 * **partial** `{ found, unfound }`. When nothing resolves the handler returns 404; see
 * `CAR_REQUEST_ERRORS.BATCH_NO_CAR_REQUESTS_RESOLVED`.
 */
export const GetCarRequestsByIdsResponseSchema = z.union([
  CarRequestArrayResponseSchema,
  GetManyCarRequestsByIdsResponseSchema,
]);

export type GetCarRequestsByIdsResponseDto = z.infer<typeof GetCarRequestsByIdsResponseSchema>;
