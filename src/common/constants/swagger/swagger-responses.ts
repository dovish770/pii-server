/** @ApiResponse description strings. */
export const SWAGGER_RESPONSES = {
  OK_USER_BY_ID: 'User by id',
  OK_LIST_USERS_BY_IDS: 'List of matching users',
  /** GET user/batch/:ids — plain array when all tokens resolved; otherwise 200 with `found` + `unfound`. */
  OK_USERS_BY_IDS: 'Array of users if all ids resolved; otherwise partial `found` and `unfound`',
  OK_USER_NAME_BY_ID: 'User name by id',
  INTERNAL_SERVER_ERROR: 'Internal server error',
  BAD_REQUEST: 'Bad request / validation error',
  BAD_REQUEST_INVALID_CAR_REQUEST_ID: 'Bad request / invalid car request ID, or an ID that already exists',
  BAD_REQUEST_INVALID_ENTRY_REQUEST_ID: 'Bad request / invalid entry confirmation request ID, or an ID that already exists',
  BAD_REQUEST_INVALID_ID: 'Invalid request ID',
  BAD_REQUEST_INVALID_ENTRY_ID: 'Invalid id',
  DELETED_USER: 'Deleted user',
  DELETED_CAR: 'Deleted car',
  DELETED_CAR_REQUEST: 'Deleted car request',
  DELETED_ENTRY_REQUEST: 'Deleted entry confirmation request',
  DELETED_FORM_USER: 'Deleted authorized form user',
  CREATED_FORM_USER: 'Authorized form user created',
  CREATED_FORM_USERS: 'Authorized form users created',
  NOT_FOUND_FORM_USER: 'Form user not found by phone',
  OK_FORM_USER: 'Authorized form user',
  OK_LIST_FORM_USERS: 'List of all authorized form users',
  OK_UPDATED_FORM_USER: 'Authorized form user updated',
  OK_LIST_USERS: 'List of all users',
  OK_UPDATED_USER: 'User updated',
  /** POST user/upsert: counts only, plus id+error per failed item in `failedUsers[]`. */
  OK_UPSERTED_USERS: 'Users upserted in bulk: succeeded/failed counts, and failedUsers[] with a reason per id',
  NOT_FOUND_USER: 'User not found',
  /** GET user/batch/:ids when no id could be resolved; `error.details.unfound` lists reasons. */
  NOT_FOUND_USERS_BATCH: 'No users matched; per-id reasons in error details',
  OK_UPDATED_CAR: 'Car updated',
  /** POST car/upsert: counts only, plus id+error per failed item in `failedCars[]`. */
  OK_UPSERTED_CARS: 'Cars upserted in bulk: succeeded/failed counts, and failedCars[] with a reason per id',
  NOT_FOUND_CAR: 'Car not found',
  OK_LIST_CARS_BY_IDS: 'List of matching cars',
  /** GET car/batch/:ids — plain array when all tokens resolved; otherwise 200 with `found` + `unfound`. */
  OK_CARS_BY_IDS: 'Array of cars if all ids resolved; otherwise partial `found` and `unfound`',
  /** GET car/batch/:ids when no id could be resolved; `error.details.unfound` lists reasons. */
  NOT_FOUND_CARS_BATCH: 'No cars matched; per-id reasons in error details',
  CONFLICT_PHONE_EXISTS: 'Phone already exists',
  CREATED_USER: 'User created',
  CREATED_CAR_REQUEST: 'Car request created',
  CREATED_ENTRY_REQUEST: 'Entry confirmation request created',
  OK_LIST_CARS: 'List of all cars',
  CREATED_CAR: 'Car created',
  CONFLICT_CAR_VEHICLE_NUMBER: 'A car with this vehicle number already exists',
  OK_CAR_BY_NUMBER: 'Car matching the vehicle number',
  OK_USER_ID: 'User id',
  OK_USER_BY_PHONE: 'User by phone number, or false when no user matches',
  /** GET user/by-value/:value — empty array when nothing matches. */
  OK_USER_IDS_BY_KEY: 'Ids of the matching users; empty array when none match',
  NOT_FOUND_CAR_REQUEST: 'Car request not found',
  NOT_FOUND_ENTRY_REQUEST: 'Entry confirmation request not found',
  /** GET car-request/batch/:ids when no id could be resolved; `error.details.unfound` lists reasons. */
  NOT_FOUND_CAR_REQUESTS_BATCH: 'No car requests matched; per-id reasons in error details',
  /** GET entry-request/batch/:ids when no id could be resolved; `error.details.unfound` lists reasons. */
  NOT_FOUND_ENTRY_REQUESTS_BATCH: 'No entry confirmation requests matched; per-id reasons in error details',
  OK_LIST_CAR_REQUESTS: 'List of matching car requests',
  OK_LIST_ENTRY_REQUESTS: 'List of matching entry confirmation requests',
  /** GET car-request/batch/:ids — plain array when all tokens resolved; otherwise 200 with `found` + `unfound`. */
  OK_CAR_REQUESTS_BY_IDS: 'Array of car requests if all ids resolved; otherwise partial `found` and `unfound`',
  /** GET entry-request/batch/:ids — plain array when all tokens resolved; otherwise 200 with `found` + `unfound`. */
  OK_ENTRY_REQUESTS_BY_IDS: 'Array of entry confirmation requests if all ids resolved; otherwise partial `found` and `unfound`',
  OK_LIST_CAR_REQUESTS_ALL: 'List of all car requests',
  OK_LIST_ENTRY_REQUESTS_ALL: 'List of all entry confirmation requests',
  OK_CAR_REQUEST_BY_ID: 'Car request by id',
  OK_ENTRY_REQUEST_BY_ID: 'Entry confirmation request by id',
  OK_UPDATED_CAR_REQUEST: 'Car request updated',
  /** POST car-request/upsert: counts only, plus id+error per failed item in `failedCarRequests[]`. */
  OK_UPSERTED_CAR_REQUESTS: 'Car requests upserted in bulk: succeeded/failed counts, and failedCarRequests[] with a reason per id',
  OK_UPDATED_ENTRY_REQUEST: 'Entry confirmation request updated',
} as const;

/** @ApiParam description strings (keys align with API_PARAM_KEYS where applicable). */
export const SWAGGER_PARAM_DESCRIPTIONS = {
  id: 'User unique identifier',
  userIds: 'Comma-separated user IDs',
  carId: 'Car unique identifier',
  carIds: 'Comma-separated car IDs',
  formUserId: 'Authorized form user unique identifier',
  carRequestId: 'Car request unique identifier',
  entryRequestId: 'Entry confirmation request unique identifier',
  carRequestIds: 'Comma-separated car request IDs',
  entryRequestIds: 'Comma-separated entry confirmation request IDs',
  userName: 'User name',
  phoneNumber: 'Phone number',
  phone: 'Phone number',
  vehicleNumber: 'Vehicle number',
  userSearchKey:
    'Phone number (digits, optional leading +), or a name. Two words: exact match first (first+last in either order, both words as the first name, or the whole value as the full user name); if none, any user whose first or last name equals either word. One word: matched against first name, last name and full user name',
} as const;

/** Swagger UI path and OpenAPI document metadata. */
export const SWAGGER_DOC = {
  TITLE: 'PII Server',
  DESCRIPTION: 'API for PII (Personally Identifiable Information) management',
  VERSION: '1.0.0',
  PATH: 'api/docs',
  BEARER_AUTH_NAME: 'JWT',
} as const;

/** Bearer auth scheme for DocumentBuilder.addBearerAuth. */
export const SWAGGER_BEARER_AUTH = {
  TYPE: 'http',
  SCHEME: 'bearer',
  BEARER_FORMAT: 'JWT',
  IN: 'header',
} as const;

/** @ApiTags values per resource. */
export const SWAGGER_TAGS = {
  CARS: 'Cars',
  USERS: 'Users',
  CAR_REQUESTS: 'Car Requests',
  ENTRY_REQUESTS: 'Entry Confirmation Requests',
} as const;
