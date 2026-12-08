export const USER_ROUTES = {
  ROOT: 'user',
  /** Same path for GET (by id), PATCH, DELETE; distinct from `user/id/...` etc. */
  BY_ID: 'user/:id',
  GET_BY_ID: 'user/:id',
  GET_NAME_BY_ID: 'user/get-name-by-id/:id',
  ID_BY_USER_NAME: 'user/id/:userName',
  GET_BY_PHONE: 'user/by-phone/:phoneNumber',
  UPSERT_BULK: 'user/upsert',
  /** Batch GET lives under its own static `batch/` segment so it never collides with `user/:id`. */
  BY_IDS: 'user/batch/:ids',
  /** Search by a free-text value (phone number or name); static `by-value/` segment avoids `user/:id`. */
  GET_IDS_BY_VALUE: 'user/by-value/:value',
} as const;

export const USER_ERRORS = {
  USER_NOT_FOUND: {
    code: 'USER NOT FOUND',
    message: 'The requested user was not found.',
    httpStatus: 404,
  },
  BATCH_NO_USERS_RESOLVED: {
    code: 'BATCH NO USERS RESOLVED',
    message:
      'None of the requested user IDs were returned. See error details for per-id reasons.',
    httpStatus: 404,
  },
} as const;

export const USER_EVENTS = {
  USER_CREATED: 'USER_CREATED',
  USER_GET_BY_ID: 'USER_GET_BY_ID',
  USER_GET_NAME_BY_ID: 'USER_GET_NAME_BY_ID',
  USER_ID_LOOKUP: 'USER_ID_LOOKUP',
  USER_PHONE_LOOKUP: 'USER_PHONE_LOOKUP',
  USER_LIST_FETCHED: 'USER_LIST_FETCHED',
  USER_UPDATED: 'USER_UPDATED',
  USER_DELETED: 'USER_DELETED',
  USERS_UPSERTED: 'USERS_UPSERTED',
  USERS_FETCHED_BY_IDS: 'USERS_FETCHED_BY_IDS',
  USER_IDS_FETCHED_BY_VALUE: 'USER_IDS_FETCHED_BY_VALUE',
} as const;

export const USER_FIELDS = {
  ID: 'id',
  USER_NAME: 'user_name',
  PHONE_NUMBER: 'phone_number',
  USER_NAME_HASH: 'user_name_hash',
  PHONE_NUMBER_HASH: 'phone_number_hash',
  FIRST_NAME_HASH: 'first_name_hash',
  LAST_NAME_HASH: 'last_name_hash',
} as const;

/** Splits `user_name` into words: any run of whitespace counts as one separator. */
export const USER_NAME_WORD_SEPARATOR = /\s+/;

/** A name needs at least this many words to be split into first and last name. */
export const USER_NAME_MIN_WORDS_TO_SPLIT = 2;

/**
 * A search key counts as a phone number when it is only digits (optionally led by `+`)
 * and 7–15 digits long (E.164 max). Anything else is searched as a name.
 */
export const PHONE_NUMBER_REGEX = /^\+?\d{7,15}$/;

/** A name search key keeps at most this many words: the last ones (first + last name). */
export const USER_SEARCH_KEY_MAX_NAME_WORDS = 2;

/** Rows read per page by the name-part hash backfill script. */
export const USER_NAME_PARTS_BACKFILL_BATCH_SIZE = 500;

export const USER_NAME_PARTS_BACKFILL_EVENTS = {
  STARTED: 'USER_NAME_PARTS_BACKFILL_STARTED',
  ROW_FAILED: 'USER_NAME_PARTS_BACKFILL_ROW_FAILED',
  FINISHED: 'USER_NAME_PARTS_BACKFILL_FINISHED',
  ABORTED: 'USER_NAME_PARTS_BACKFILL_ABORTED',
} as const;

export const USER_HASHABLE_FIELDS = [USER_FIELDS.USER_NAME, USER_FIELDS.PHONE_NUMBER] as const;

/** `POST user/upsert` response body uses these keys: counts plus the per-id failure list. */
export const USER_UPSERT_BULK_RESPONSE_KEYS = {
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  FAILED_USERS: 'failedUsers',
} as const;
