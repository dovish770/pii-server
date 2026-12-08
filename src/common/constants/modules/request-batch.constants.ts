/**
 * Shared by every module with a comma-separated batch GET (car requests, entry
 * confirmation requests, users, cars): public request id format and the batch response semantics.
 */

/** Separator for the comma-separated `:ids` route param. */
export const REQUEST_IDS_SEPARATOR = ',';

/** Public request id: length and allowed characters. */
export const REQUEST_ID_FORMAT = {
  MAX_LENGTH: 128,
  PATTERN: /^[A-Za-z0-9_-]+$/,
  ZOD_MESSAGE:
    'Request id must be 1–128 characters (letters, digits, underscore, hyphen only)',
} as const;

/** Batch GET when some ids fail: partial JSON body uses these keys. Same `unfound` key in `error.details` on 404 when nothing resolves. */
export const GET_BY_IDS_RESPONSE_KEYS = {
  FOUND: 'found',
  UNFOUND: 'unfound',
} as const;

/** Why a batch id was not included in the success list (partial 200 and error `details.unfound[]`). */
export const UNFOUND_REQUEST_REASON = {
  INVALID_ID: 'invalid_id',
  NOT_FOUND: 'not_found',
} as const;

/** zod / OpenAPI: allowed `reason` values = {@link UNFOUND_REQUEST_REASON} */
export const UNFOUND_REQUEST_REASON_VALUES = [
  UNFOUND_REQUEST_REASON.INVALID_ID,
  UNFOUND_REQUEST_REASON.NOT_FOUND,
] as const;

export type UnfoundRequestReason =
  (typeof UNFOUND_REQUEST_REASON_VALUES)[number];

/** For Swagger DTO `GET_BY_IDS_UNFOUND_REASON` text (lists enum semantics). */
export const UNFOUND_REQUEST_REASON_SWAGGER = {
  COMBINED: `${UNFOUND_REQUEST_REASON.INVALID_ID}: ID format failed validation; ` +
    `${UNFOUND_REQUEST_REASON.NOT_FOUND}: valid ID with no matching row`,
} as const;
