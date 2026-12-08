/**
 * `car-request` module: routes, errors, events and `cars_requests` field names.
 * Car requests are a standalone root table — they carry no requester fields.
 */

/**
 * Batch GET lives under its own static `batch/` segment and single GET under `single/`,
 * so no two routes share an Express pattern.
 */
export const CAR_REQUEST_ROUTES = {
  ROOT: 'car-request',
  SINGLE_BY_ID: 'car-request/single/:id',
  BY_IDS: 'car-request/batch/:ids',
  BY_ID: 'car-request/:id',
  UPSERT_BULK: 'car-request/upsert',
} as const;

export const CAR_REQUEST_ERRORS = {
  CAR_REQUEST_NOT_FOUND: {
    code: 'CAR REQUEST NOT FOUND',
    message: 'The requested car request was not found.',
    httpStatus: 404,
  },
  BATCH_NO_CAR_REQUESTS_RESOLVED: {
    code: 'BATCH NO CAR REQUESTS RESOLVED',
    message:
      'None of the requested car request IDs were returned. See error details for per-id reasons.',
    httpStatus: 404,
  },
} as const;

export const CAR_REQUEST_EVENTS = {
  CAR_REQUEST_CREATED: 'CAR_REQUEST_CREATED',
  CAR_REQUESTS_FETCHED_BY_IDS: 'CAR_REQUESTS_FETCHED_BY_IDS',
  CAR_REQUEST_LIST_FETCHED: 'CAR_REQUEST_LIST_FETCHED',
  CAR_REQUEST_GET_BY_ID: 'CAR_REQUEST_GET_BY_ID',
  CAR_REQUEST_UPDATED: 'CAR_REQUEST_UPDATED',
  CAR_REQUEST_DELETED: 'CAR_REQUEST_DELETED',
  CAR_REQUESTS_UPSERTED: 'CAR_REQUESTS_UPSERTED',
} as const;

/** `POST car-request/upsert` response body uses these keys: counts plus the per-id failure list. */
export const CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS = {
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  FAILED_CAR_REQUESTS: 'failedCarRequests',
} as const;

export const CAR_REQUEST_FIELDS = {
  ID: 'id',
  PLATE_NUMBER: 'plate_number',
  OPERATOR_NAME: 'operator_name',
  OPERATOR_PHONE: 'operator_phone',
  AUTHORIZER_NAME: 'authorizer_name',
  AUTHORIZER_PHONE: 'authorizer_phone',
  COUNTERPARTY_NAME: 'counterparty_name',
  COUNTERPARTY_PHONE: 'counterparty_phone',
  COUNTERPARTY_PLATE_NUMBER: 'counterparty_plate_number',
  COUNTERPARTY_POLICY_NUMBER: 'counterparty_policy_number',
  COUNTERPARTY_NATIONAL_ID: 'counterparty_national_id',
  COUNTERPARTY_LICENSE_NUMBER: 'counterparty_license_number',
} as const;

/** Every `cars_requests` column except the primary key: the writable body fields. */
export const CAR_REQUEST_DETAIL_FIELDS = [
  CAR_REQUEST_FIELDS.PLATE_NUMBER,
  CAR_REQUEST_FIELDS.OPERATOR_NAME,
  CAR_REQUEST_FIELDS.OPERATOR_PHONE,
  CAR_REQUEST_FIELDS.AUTHORIZER_NAME,
  CAR_REQUEST_FIELDS.AUTHORIZER_PHONE,
  CAR_REQUEST_FIELDS.COUNTERPARTY_NAME,
  CAR_REQUEST_FIELDS.COUNTERPARTY_PHONE,
  CAR_REQUEST_FIELDS.COUNTERPARTY_PLATE_NUMBER,
  CAR_REQUEST_FIELDS.COUNTERPARTY_POLICY_NUMBER,
  CAR_REQUEST_FIELDS.COUNTERPARTY_NATIONAL_ID,
  CAR_REQUEST_FIELDS.COUNTERPARTY_LICENSE_NUMBER,
] as const;
