/**
 * entry-request module: routes, errors, events and entry_confirmation_requests field names.
 * Entry confirmation requests are a standalone root table - they carry no requester fields.
 */

/**
 * Batch GET lives under its own static batch/ segment and single GET under single/,
 * so no two routes share an Express pattern.
 */
export const ENTRY_REQUEST_ROUTES = {
  ROOT: 'entry-request',
  SINGLE_BY_ID: 'entry-request/single/:id',
  BY_IDS: 'entry-request/batch/:ids',
  BY_ID: 'entry-request/:id',
} as const;

export const ENTRY_REQUEST_ERRORS = {
  ENTRY_REQUEST_NOT_FOUND: {
    code: 'ENTRY REQUEST NOT FOUND',
    message: 'The requested entry confirmation request was not found.',
    httpStatus: 404,
  },
  BATCH_NO_ENTRY_REQUESTS_RESOLVED: {
    code: 'BATCH NO ENTRY REQUESTS RESOLVED',
    message:
      'None of the requested entry confirmation request IDs were returned. See error details for per-id reasons.',
    httpStatus: 404,
  },
} as const;

export const ENTRY_REQUEST_EVENTS = {
  ENTRY_REQUEST_CREATED: 'ENTRY_REQUEST_CREATED',
  ENTRY_REQUESTS_FETCHED_BY_IDS: 'ENTRY_REQUESTS_FETCHED_BY_IDS',
  ENTRY_REQUEST_LIST_FETCHED: 'ENTRY_REQUEST_LIST_FETCHED',
  ENTRY_REQUEST_GET_BY_ID: 'ENTRY_REQUEST_GET_BY_ID',
  ENTRY_REQUEST_UPDATED: 'ENTRY_REQUEST_UPDATED',
  ENTRY_REQUEST_DELETED: 'ENTRY_REQUEST_DELETED',
} as const;

export const ENTRY_REQUEST_FIELDS = {
  ID: 'id',
  ID_NUMBER: 'id_number',
  CONFIRMATION_OWNER_PHONE: 'confirmation_owner_phone',
  RANK: 'rank',
  VEHICLE_NUMBER: 'vehicle_number',
  MILITARY_ID: 'military_id',
  ESCORT_MILITARY_ID: 'escort_military_id',
  ESCORT_PHONE: 'escort_phone',
} as const;

/** Every entry_confirmation_requests column except the primary key: the writable body fields. */
export const ENTRY_REQUEST_DETAIL_FIELDS = [
  ENTRY_REQUEST_FIELDS.ID_NUMBER,
  ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE,
  ENTRY_REQUEST_FIELDS.RANK,
  ENTRY_REQUEST_FIELDS.VEHICLE_NUMBER,
  ENTRY_REQUEST_FIELDS.MILITARY_ID,
  ENTRY_REQUEST_FIELDS.ESCORT_MILITARY_ID,
  ENTRY_REQUEST_FIELDS.ESCORT_PHONE,
] as const;
