export const CAR_ROUTES = {
  ROOT: 'car',
  BY_ID: 'car/:id',
  BY_VEHICLE_NUMBER: 'car/number/:vehicleNumber',
  UPSERT_BULK: 'car/upsert',
  /** Batch GET under its own static `batch/` segment, like `user/batch/:ids`. */
  BY_IDS: 'car/batch/:ids',
} as const;

export const CAR_EVENTS = {
  CAR_LIST_FETCHED: 'CAR_LIST_FETCHED',
  CAR_BY_NUMBER_FETCHED: 'CAR_BY_NUMBER_FETCHED',
  CAR_CREATED: 'CAR_CREATED',
  CAR_GET_BY_ID: 'CAR_GET_BY_ID',
  CAR_UPDATED: 'CAR_UPDATED',
  CAR_DELETED: 'CAR_DELETED',
  CARS_UPSERTED: 'CARS_UPSERTED',
  CARS_FETCHED_BY_IDS: 'CARS_FETCHED_BY_IDS',
} as const;

export const CAR_FIELDS = {
  ID: 'id',
  VEHICLE_NUMBER: 'vehicle_number',
  VEHICLE_NUMBER_HASH: 'vehicle_number_hash',
} as const;

export const CAR_HASHABLE_FIELDS = [
  CAR_FIELDS.VEHICLE_NUMBER,
] as const;

export const CAR_ERRORS = {
  CAR_NOT_FOUND: {
    code: 'CAR NOT FOUND',
    message: 'The requested car was not found.',
    httpStatus: 404,
  },
  VEHICLE_NUMBER_ALREADY_EXISTS: {
    code: 'VEHICLE NUMBER ALREADY EXISTS',
    message: 'A car with this vehicle number already exists.',
    httpStatus: 409,
  },
  BATCH_NO_CARS_RESOLVED: {
    code: 'BATCH NO CARS RESOLVED',
    message:
      'None of the requested car IDs were returned. See error details for per-id reasons.',
    httpStatus: 404,
  },
} as const;

/** `POST car/upsert` response body uses these keys: counts plus the per-id failure list. */
export const CAR_UPSERT_BULK_RESPONSE_KEYS = {
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  FAILED_CARS: 'failedCars',
} as const;
