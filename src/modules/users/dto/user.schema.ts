import { UsersSchema } from "@generatedZod";
import z from "zod";
import { MESSAGES } from "@constants/general.constants";
import { USER_UPSERT_BULK_RESPONSE_KEYS } from "@constants/modules/user.constants";
import {
  GET_BY_IDS_RESPONSE_KEYS,
  UNFOUND_REQUEST_REASON_VALUES,
} from "@constants/modules/request-batch.constants";

/**
 * =========================================================
 * Shared
 * =========================================================
 */

/**
 * The three public user fields (`id`, `user_name`, `phone_number`) — the shape every
 * user-returning route exposes. Reuse this instead of re-picking the same fields.
 */
export const UserCoreSchema = UsersSchema.pick({
  id: true,
  user_name: true,
  phone_number: true,
});

export type UserCoreDto = z.infer<typeof UserCoreSchema>;


/**
 * =========================================================
 * api/user
 * =========================================================
 */

/**
 * POST /api/user
 * Input (Request Body)
 */
export const CreateUserInputSchema = UserCoreSchema;

export type CreateUserInputDto = z.infer<typeof CreateUserInputSchema>;


/**
 * POST /api/user
 * Response
 */
export const CreateUserResponseSchema = UsersSchema.omit({
  phone_number_hash: true,
  user_name_hash: true,
  first_name_hash: true,
  last_name_hash: true,
});

export type CreateUserResponseDto = z.infer<typeof CreateUserResponseSchema>;


/**
 * =========================================================
 * GET /api/user
 * =========================================================
 */
export const UserListResponseSchema = CreateUserResponseSchema.array();

export type UserListResponseDto = z.infer<typeof UserListResponseSchema>;


/**
 * =========================================================
 * POST /api/user/upsert
 * =========================================================
 */

/**
 * POST /api/user/upsert
 * Input (Request Body) — array of users to create or update by id.
 */
export const UpsertUsersBulkInputSchema = CreateUserInputSchema.array();

export type UpsertUsersBulkInputDto = z.infer<typeof UpsertUsersBulkInputSchema>;


/** Why a single item failed to upsert (`POST user/upsert` response `failedUsers[]`). */
export const UpsertUserFailureSchema = z.object({
  id: z.string(),
  error: z.string(),
});

export type UpsertUserFailureDto = z.infer<typeof UpsertUserFailureSchema>;

/**
 * POST /api/user/upsert
 * Response — counts only; successful users are not echoed back, just how many
 * succeeded/failed, plus the id + error reason for each failed item.
 */
export const UpsertUsersBulkResponseSchema = z.object({
  [USER_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: z.number().int().nonnegative(),
  [USER_UPSERT_BULK_RESPONSE_KEYS.FAILED]: z.number().int().nonnegative(),
  [USER_UPSERT_BULK_RESPONSE_KEYS.FAILED_USERS]: UpsertUserFailureSchema.array(),
});

export type UpsertUsersBulkResponseDto = z.infer<typeof UpsertUsersBulkResponseSchema>;


/**
 * PATCH /api/user/:id
 * Body: partial; at least one field.
 */
export const UpdateUserInputSchema = CreateUserInputSchema.omit({ id: true })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: MESSAGES.UPDATE_AT_LEAST_ONE_FIELD },
  );

export type UpdateUserInputDto = z.infer<typeof UpdateUserInputSchema>;


/**
 * =========================================================
 * api/user/:id
 * =========================================================
 */

/**
 * GET api/user/:id
 * Params
 */
export const UserIdParamSchema = UsersSchema.shape.id;

export type UserIdParamDto = z.infer<typeof UserIdParamSchema>;


/**
 * GET api/user/:id
 * Response
 */
export const UserGetByIdResponseSchema = UserCoreSchema;

export type UserGetByIdResponseDto = z.infer<typeof UserGetByIdResponseSchema>;


/**
 * =========================================================
 * GET /api/user/batch/:ids
 * =========================================================
 */

/**
 * Params: comma-separated raw ID tokens. Per-token format is not validated here — use
 * {@link UserIdParamSchema} in the service for partial success.
 */
export const UserIdsParamSchema = z.string();

export type UserIdsParamDto = z.infer<typeof UserIdsParamSchema>;

/** Why a requested ID was not included in `found`. */
export const UnfoundUserReasonSchema = z.enum(UNFOUND_REQUEST_REASON_VALUES);

export const UnfoundUserEntrySchema = z.object({
  id: z.string(),
  reason: UnfoundUserReasonSchema,
});

export type UnfoundUserEntryDto = z.infer<typeof UnfoundUserEntrySchema>;

/**
 * Partial success: located users plus per-token invalid/missing IDs. An array rather
 * than a record keyed by id, since response keys are camelCased app-wide and arbitrary
 * ids (e.g. containing hyphens/underscores) would otherwise be corrupted.
 */
export const GetManyUsersByIdsResponseSchema = z.object({
  [GET_BY_IDS_RESPONSE_KEYS.FOUND]: UserGetByIdResponseSchema.array(),
  [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: z.array(UnfoundUserEntrySchema),
});

export type GetManyUsersByIdsResponseDto = z.infer<typeof GetManyUsersByIdsResponseSchema>;

/**
 * 200 when at least one id matches: either a **plain array** (if every token resolved) or
 * **partial** `{ found, unfound }`. When nothing resolves the handler returns 404; see
 * `USER_ERRORS.BATCH_NO_USERS_RESOLVED`.
 */
export const GetUsersByIdsResponseSchema = z.union([
  UserGetByIdResponseSchema.array(),
  GetManyUsersByIdsResponseSchema,
]);

export type GetUsersByIdsResponseDto = z.infer<typeof GetUsersByIdsResponseSchema>;


/**
 * =========================================================
 * api/user/get-name-by-id/:id
 * =========================================================
 */

/**
 * GET api/user/get-name-by-id/:id
 * Response
 */
export const NameByIdResponseSchema =
  UsersSchema.pick({
    user_name: true,
  });

export type NameByIdResponseDto = z.infer<typeof NameByIdResponseSchema>;


/**
 * =========================================================
 * api/user/id/:userName
 * =========================================================
 */

/**
 * GET api/user/id/:userName
 * Params
 */
export const UserNameParamSchema = UsersSchema.shape.user_name;

export type UserNameParamDto = z.infer<typeof UserNameParamSchema>;


/**
 * =========================================================
 * api/user/id/:id
 * =========================================================
 */

/**
 * GET api/user/id/:id
 * Response
 */
export const UserIdOnlyResponseSchema =
  UsersSchema.pick({
    id: true,
  });

export type UserIdOnlyResponseDto = z.infer<typeof UserIdOnlyResponseSchema>;


/**
 * GET api/user/by-phone/:phoneNumber
 * Params
 */
export const UserPhoneParamSchema = UsersSchema.shape.phone_number;

export type UserPhoneParamDto = z.infer<typeof UserPhoneParamSchema>;


/**
 * =========================================================
 * api/user/by-phone/:phoneNumber
 * =========================================================
 */

/**
 * GET api/user/by-phone/:phoneNumber
 * Response — the user behind that phone number, or `false` when none matches
 * (a miss is a normal outcome here, not a 404).
 */
export const UserByPhoneResponseSchema = z.union([
  UserCoreSchema,
  z.literal(false),
]);

export type UserByPhoneResponseDto = z.infer<typeof UserByPhoneResponseSchema>;


/**
 * =========================================================
 * api/user/by-value/:value
 * =========================================================
 */

/**
 * GET api/user/by-value/:value
 * Params — a phone number or a name (one or more words); trimmed, must not be blank.
 */
export const UserSearchKeyParamSchema = z.string().trim().min(1);

export type UserSearchKeyParamDto = z.infer<typeof UserSearchKeyParamSchema>;

/**
 * GET api/user/by-value/:value
 * Response — ids of the matching users; an empty array when none match (not a 404).
 */
export const UserIdsByKeyResponseSchema = UsersSchema.shape.id.array();

export type UserIdsByKeyResponseDto = z.infer<typeof UserIdsByKeyResponseSchema>;
