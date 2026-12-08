/** Car test IDs */
export const TEST_CAR_IDS = {
  ONE: 'c1',
  TWO: 'c2',
  ID1: 'car-id-1',
  MISSING: 'missing-car-id',
} as const;

/** Vehicle numbers used in tests */
export const TEST_VEHICLE_NUMBERS = {
  V1: 'V1',
  V2: 'V2',
  PLATE_A: 'PLATE-A',
} as const;

/** Hash values / prefixes used in repository tests */
export const TEST_CAR_HASH = {
  PREFIX: 'hash_',
  H1: 'h1',
  H_V1: 'hash_v1',
} as const;

/** Error messages raised by mocked repository calls in bulk-upsert tests */
export const TEST_CAR_ERROR_MESSAGES = {
  UNIQUE_CONSTRAINT: 'unique constraint violation',
} as const;

/** Prisma error code used in tests */
export const TEST_CAR_PRISMA_CODE = {
  UNIQUE_VIOLATION: 'P2002',
} as const;

/** Model/response field names (for test data shapes) */
export const CAR_FIELDS = {
  ID: 'id',
  VEHICLE_NUMBER: 'vehicle_number',
  VEHICLE_NUMBER_HASH: 'vehicle_number_hash',
} as const;

/** Describe block names */
export const CAR_DESCRIBE_NAMES = {
  CAR_REPOSITORY: 'CarsRepository',
  CAR_SERVICE: 'CarsService',
  CAR_CONTROLLER: 'CarsController',
  GET_ALL_CARS: 'getAllCars',
  GET_CAR_BY_ID: 'getCarById',
  GET_CAR_BY_VEHICLE_NUMBER: 'getCarByVehicleNumber',
  CREATE_CAR: 'createCar',
  UPDATE_CAR: 'updateCar',
  DELETE_CAR: 'deleteCar',
  UPSERT_CARS_BULK: 'upsertCarsBulk',
  GET_CARS_BY_IDS: 'getCarsByIds',
} as const;

/** Repository test it() names */
export const CAR_REPO_IT_NAMES = {
  CREATE_APPLIES_ENCRYPTION_AND_HASHING: 'create applies encryption and hashing',
  UPDATE_APPLIES_HASHING: 'update applies hashing for hashable fields',
  FIND_UNIQUE_RETURNS_DECRYPTED: 'findUnique returns decrypted entity',
  FIND_BY_VEHICLE_NUMBER_HASHED_LOOKUP: 'findByVehicleNumber uses hashed lookup',
  FIND_BY_IDS_RETURNS_MATCHING: 'findByIds returns matching entities',
  THROWS_ON_UNIQUE_VIOLATION: 'throws BusinessException on unique violation',
} as const;

/** Service test it() names */
export const CAR_SERVICE_IT_NAMES = {
  RETURNS_ALL_CARS: 'returns all cars and does not expose hash fields',
  RETURNS_CAR_BY_VEHICLE_NUMBER: 'returns car when found by vehicle number',
  THROWS_CAR_NOT_FOUND: 'throws BusinessException with CAR_NOT_FOUND when car missing',
  CREATES_CAR: 'creates car and returns mapped response',
  THROWS_VEHICLE_NUMBER_EXISTS: 'throws VEHICLE_NUMBER_ALREADY_EXISTS on unique vehicle number',
  RETHROWS_NON_UNIQUE_ERRORS: 're-throws other errors from repository',
  RETURNS_CAR_BY_ID: 'returns car when found by id',
  THROWS_CAR_NOT_FOUND_BY_ID: 'throws CAR_NOT_FOUND when getCarById misses',
  UPDATES_CAR: 'updates car with partial fields',
  DELETES_CAR: 'deletes car and returns snapshot',
  UPSERT_BULK_CREATES_AND_UPDATES: 'creates missing cars and updates existing ones, returning succeeded/failed counts',
  UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE: 'reports per-id failures in failedCars when one item throws, without aborting the rest',
  UPSERT_BULK_REPORTS_VEHICLE_NUMBER_CONFLICT: 'reports a duplicate vehicle number as VEHICLE_NUMBER_ALREADY_EXISTS in failedCars',
  GET_BY_IDS_ALL_FOUND: 'returns a plain array when every id resolves (without hash fields)',
  GET_BY_IDS_NOT_FOUND: 'lists not_found for missing ids',
  GET_BY_IDS_EMPTY: 'returns an empty array for an empty id list',
  GET_BY_IDS_DEDUPES: 'queries each unique id once',
  GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE: 'throws with unfound details when nothing resolves',
} as const;

/** Controller test it() names */
export const CAR_CONTROLLER_IT_NAMES = {
  GET_ALL_CARS_DELEGATES: 'getAllCars delegates to service and returns result',
  GET_CAR_BY_VEHICLE_NUMBER_USES_PARAM: 'getCarByVehicleNumber uses param vehicleNumber',
  CREATE_CAR_DELEGATES: 'createCar delegates to service with body',
  GET_CAR_BY_ID_DELEGATES: 'getCarById delegates with id',
  UPDATE_CAR_DELEGATES: 'updateCar delegates with id and body',
  DELETE_CAR_DELEGATES: 'deleteCar delegates with id',
  UPSERT_BULK_DELEGATES: 'upsertCarsBulk delegates to service',
  GET_BY_IDS_USES_PARAM: 'getCarsByIds uses param ids',
  GET_BY_IDS_RETURNS_PARTIAL: 'getCarsByIds returns service result with found and unfound',
} as const;
