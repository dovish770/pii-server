import { z } from "zod";
import { EntryConfirmationRequestSchema } from "@generatedZod";
import { MESSAGES } from "@constants/general.constants";
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_ID_FORMAT,
  UNFOUND_REQUEST_REASON_VALUES,
} from "@constants/modules/request-batch.constants";

export type { UnfoundRequestReason } from "@constants/modules/request-batch.constants";

/**
 * Entry confirmation request primary key format
 */
export const EntryRequestIdParamSchema = z
  .string()
  .min(1)
  .max(REQUEST_ID_FORMAT.MAX_LENGTH)
  .regex(REQUEST_ID_FORMAT.PATTERN, { message: REQUEST_ID_FORMAT.ZOD_MESSAGE });

const entryRowWithoutId = EntryConfirmationRequestSchema.omit({ id: true });

/**
 * Every entry_confirmation_requests column except the id.
 * Required: DB non-nullable columns. Optional: nullable columns.
 */
export const EntryRequestDetailsSchema = entryRowWithoutId
  .pick({
    id_number: true,
    confirmation_owner_phone: true,
  })
  .merge(
    entryRowWithoutId
      .pick({
        rank: true,
        vehicle_number: true,
        military_id: true,
        escort_military_id: true,
        escort_phone: true,
      })
      .partial(),
  );

export type EntryRequestDetailsDto = z.infer<typeof EntryRequestDetailsSchema>;


/**
 * =========================================================
 * api/entry-request
 * =========================================================
 */

/**
 * POST api/entry-request
 * Input (Request Body)
 */
export const CreateEntryRequestSchema = z
  .object({ id: EntryRequestIdParamSchema })
  .merge(EntryRequestDetailsSchema);

export type CreateEntryRequestDto = z.infer<typeof CreateEntryRequestSchema>;

/**
 * POST api/entry-request
 * Response - the stored row, so POST and GET return the same shape.
 */
export const CreateEntryRequestResponseSchema = CreateEntryRequestSchema;

export type CreateEntryRequestResponseDto = z.infer<typeof CreateEntryRequestResponseSchema>;

/**
 * GET api/entry-request
 * Response (Array)
 */
export const EntryRequestArrayResponseSchema = CreateEntryRequestResponseSchema.array();

export type EntryRequestArrayResponseDto = z.infer<typeof EntryRequestArrayResponseSchema>;


/**
 * =========================================================
 * PATCH api/entry-request/:id
 * =========================================================
 */
export const UpdateEntryRequestInputSchema = EntryRequestDetailsSchema.partial().refine(
  (data) =>
    Object.keys(data as object).some(
      (key) => (data as Record<string, unknown>)[key] !== undefined,
    ),
  { message: MESSAGES.UPDATE_AT_LEAST_ONE_FIELD },
);

export type UpdateEntryRequestInputDto = z.infer<typeof UpdateEntryRequestInputSchema>;


/**
 * =========================================================
 * GET api/entry-request/batch/:ids
 * =========================================================
 */

/**
 * Params: comma-separated raw ID tokens. Per-token format is not validated here - use
 * {@link EntryRequestIdParamSchema} in the service for partial success.
 */
export const EntryRequestIdsParamSchema = z.string();

/** Why a requested ID was not included in found. */
export const UnfoundEntryRequestEntrySchema = z.object({
  id: z.string(),
  reason: z.enum(UNFOUND_REQUEST_REASON_VALUES),
});

export type UnfoundEntryRequestEntryDto = z.infer<typeof UnfoundEntryRequestEntrySchema>;

/** Partial success: located rows plus per-token invalid/missing IDs. */
export const GetManyEntryRequestsByIdsResponseSchema = z.object({
  [GET_BY_IDS_RESPONSE_KEYS.FOUND]: CreateEntryRequestResponseSchema.array(),
  [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: z.array(UnfoundEntryRequestEntrySchema),
});

export type GetManyEntryRequestsByIdsResponseDto = z.infer<typeof GetManyEntryRequestsByIdsResponseSchema>;

/**
 * 200 when at least one id matches: either a **plain array** (if every token resolved) or
 * **partial** found / unfound. When nothing resolves the handler returns 404; see
 * ENTRY_REQUEST_ERRORS.BATCH_NO_ENTRY_REQUESTS_RESOLVED.
 */
export const GetEntryRequestsByIdsResponseSchema = z.union([
  EntryRequestArrayResponseSchema,
  GetManyEntryRequestsByIdsResponseSchema,
]);

export type GetEntryRequestsByIdsResponseDto = z.infer<typeof GetEntryRequestsByIdsResponseSchema>;
