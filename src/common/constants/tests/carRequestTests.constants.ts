/** Car request test IDs */
export const TEST_CAR_REQUEST_IDS = {
  ONE: '1',
  TWO: '2',
  ID1: 'id1',
  ID2: 'id2',
  INVALID: 'bad@id',
  MISSING: '999',
} as const;

/** Values used to build car request payloads in tests */
export const TEST_CAR_REQUEST_VALUES = {
  PLATE_NUMBER: 'V1',
  PLATE_NUMBER_2: 'V2',
  OPERATOR_NAME: 'Operator One',
  OPERATOR_NAME_2: 'Operator Two',
  OPERATOR_PHONE: '+10000000001',
  AUTHORIZER_NAME: 'Authorizer One',
  AUTHORIZER_PHONE: '+10000000002',
  COUNTERPARTY_NAME: 'Counterparty One',
  COUNTERPARTY_PHONE: '+10000000003',
  COUNTERPARTY_PLATE_NUMBER: 'V3',
  COUNTERPARTY_POLICY_NUMBER: 'POLICY-1',
  COUNTERPARTY_NATIONAL_ID: 'CP-1',
  COUNTERPARTY_LICENSE_NUMBER: 'LIC-1',
} as const;

/** Error messages raised by mocked repository calls in bulk-upsert tests */
export const TEST_CAR_REQUEST_ERROR_MESSAGES = {
  UNIQUE_CONSTRAINT: 'unique constraint violation',
} as const;

/** Model/response field names (for test data shapes) */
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

/** Describe block names */
export const CAR_REQUEST_DESCRIBE_NAMES = {
  CAR_REQUEST_REPOSITORY: 'CarRequestsRepository',
  CAR_REQUEST_SERVICE: 'CarRequestsService',
  CAR_REQUEST_CONTROLLER: 'CarRequestsController',
  CREATE_CAR_REQUEST_SCHEMA: 'CreateCarRequestSchema',
  UPDATE_CAR_REQUEST_SCHEMA: 'UpdateCarRequestInputSchema',
  UPSERT_CAR_REQUESTS_BULK_SCHEMA: 'UpsertCarRequestsBulkInputSchema',
  CREATE_CAR_REQUEST: 'createCarRequest',
  UPSERT_CAR_REQUESTS_BULK: 'upsertCarRequestsBulk',
  GET_CAR_REQUESTS_BY_IDS: 'getCarRequestsByIds',
  FIND_BY_ID: 'findById',
  FIND_ALL: 'findAll',
  UPDATE_CAR_REQUEST: 'updateCarRequest',
  DELETE_CAR_REQUEST: 'deleteCarRequest',
} as const;

/** Repository test it() names */
export const CAR_REQUEST_REPO_IT_NAMES = {
  CREATE_APPLIES_ENCRYPTION: 'create applies encryption',
  FIND_BY_ID_RETURNS_DECRYPTED: 'findById returns decrypted entity',
  FIND_BY_IDS_RETURNS_MATCHING: 'findByIds returns matching entities',
  UPDATE_RETURNS_DECRYPTED: 'update encrypts the patch and returns the decrypted row',
  DELETE_RETURNS_DECRYPTED: 'delete returns the decrypted removed row',
  THROWS_ON_UNIQUE_VIOLATION: 'throws BusinessException on unique violation',
} as const;

/** Service test it() names */
export const CAR_REQUEST_SERVICE_IT_NAMES = {
  CREATES_WITH_ALL_FIELDS: 'creates a car request with every detail field',
  CREATES_WITH_ID_ONLY: 'creates a car request with no detail fields',
  OMITS_UNSENT_FIELDS: 'does not send fields that were absent from the body',
  THROWS_WHEN_REPOSITORY_THROWS: 'propagates repository failures',
  RETURNS_LIST_ALL: 'returns every car request',
  RETURNS_SINGLE_BY_ID: 'returns the car request for one id',
  THROWS_NOT_FOUND_BY_ID: 'throws CAR_REQUEST_NOT_FOUND when the id is missing',
  GET_BY_IDS_ALL_FOUND: 'returns a plain array when every id resolves',
  GET_BY_IDS_INVALID_TOKENS: 'lists invalid_id in unfound',
  GET_BY_IDS_NOT_FOUND: 'lists not_found for valid missing ids',
  GET_BY_IDS_MIXED: 'returns found and mixed unfound reasons',
  GET_BY_IDS_EMPTY: 'returns an empty array for an empty id list',
  GET_BY_IDS_DEDUPES: 'queries each unique id once',
  GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE: 'throws with unfound details when nothing resolves',
  UPDATES_CAR_REQUEST: 'applies a partial update and returns the stored row',
  UPDATE_CLEARS_WITH_NULL: 'passes an explicit null through as a cleared column',
  THROWS_NOT_FOUND_ON_UPDATE: 'throws CAR_REQUEST_NOT_FOUND when updating a missing id',
  DELETES_CAR_REQUEST: 'deletes and returns the removed row',
  THROWS_NOT_FOUND_ON_DELETE: 'throws CAR_REQUEST_NOT_FOUND when deleting a missing id',
  UPSERT_BULK_CREATES_AND_UPDATES: 'creates missing car requests and updates existing ones, returning succeeded/failed counts',
  UPSERT_BULK_UPDATE_WRITES_ONLY_SENT_FIELDS: 'on update writes only the sent fields, passing null through as a clear',
  UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE: 'reports per-id failures in failedCarRequests when one item throws, without aborting the rest',
  UPSERT_BULK_REPORTS_BUSINESS_ERROR_MESSAGE: 'reports the BusinessException message for a failed item',
  UPSERT_BULK_EMPTY: 'returns zero counts and touches no rows for an empty array',
} as const;

/** Controller test it() names */
export const CAR_REQUEST_CONTROLLER_IT_NAMES = {
  CREATE_DELEGATES: 'createCarRequest delegates to service with body',
  FIND_ALL_DELEGATES: 'findAllCarRequests delegates to service',
  GET_BY_ID_DELEGATES: 'findCarRequestById delegates with id',
  GET_BY_IDS_USES_PARAM: 'getCarRequestsByIds uses param ids',
  GET_BY_IDS_RETURNS_PARTIAL: 'getCarRequestsByIds returns service result with found and unfound',
  UPDATE_DELEGATES: 'updateCarRequest delegates with id and body',
  DELETE_DELEGATES: 'deleteCarRequest delegates with id',
  UPSERT_BULK_DELEGATES: 'upsertCarRequestsBulk delegates to service',
} as const;

/** Schema test it() names */
export const CAR_REQUEST_SCHEMA_IT_NAMES = {
  ACCEPTS_ID_ONLY: 'accepts a body with only an id',
  ACCEPTS_ALL_DETAIL_FIELDS: 'accepts every detail field',
  ACCEPTS_NULL_DETAILS: 'accepts null for nullable detail columns',
  REJECTS_MISSING_ID: 'rejects a body without an id',
  REJECTS_INVALID_ID: 'rejects an id with disallowed characters',
  REJECTS_EMPTY_PATCH: 'rejects a patch with no fields',
  ACCEPTS_SINGLE_FIELD_PATCH: 'accepts a patch with one field',
  ACCEPTS_NULL_PATCH: 'accepts a patch that clears a column with null',
  ACCEPTS_BULK_ITEMS: 'accepts an array of car requests',
  REJECTS_BULK_ITEM_WITH_INVALID_ID: 'rejects the batch when any item has an invalid id',
  REJECTS_NON_ARRAY_BULK_BODY: 'rejects a body that is not an array',
} as const;
