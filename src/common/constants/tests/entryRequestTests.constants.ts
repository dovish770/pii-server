/** Entry confirmation request test IDs */
export const TEST_ENTRY_REQUEST_IDS = {
  ONE: '1',
  TWO: '2',
  ID1: 'id1',
  ID2: 'id2',
  INVALID: 'bad@id',
  MISSING: '999',
} as const;

/** Values used to build entry confirmation request payloads in tests */
export const TEST_ENTRY_REQUEST_VALUES = {
  ID_NUMBER: 'ID-1',
  ID_NUMBER_2: 'ID-2',
  CONFIRMATION_OWNER_PHONE: '+10000000001',
  CONFIRMATION_OWNER_PHONE_2: '+10000000002',
  RANK: 'captain',
  RANK_2: 'major',
  VEHICLE_NUMBER: 'V1',
  MILITARY_ID: 'MIL-1',
  ESCORT_MILITARY_ID: 'MIL-ESC-1',
  ESCORT_PHONE: '+10000000003',
} as const;

/** Model/response field names (for test data shapes) */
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

/** Describe block names */
export const ENTRY_REQUEST_DESCRIBE_NAMES = {
  ENTRY_REQUEST_REPOSITORY: 'EntryRequestsRepository',
  ENTRY_REQUEST_SERVICE: 'EntryRequestsService',
  ENTRY_REQUEST_CONTROLLER: 'EntryRequestsController',
  CREATE_ENTRY_REQUEST_SCHEMA: 'CreateEntryRequestSchema',
  UPDATE_ENTRY_REQUEST_SCHEMA: 'UpdateEntryRequestInputSchema',
  CREATE_ENTRY_REQUEST: 'createEntryRequest',
  GET_ENTRY_REQUESTS_BY_IDS: 'getEntryRequestsByIds',
  FIND_BY_ID: 'findById',
  FIND_ALL: 'findAll',
  UPDATE_ENTRY_REQUEST: 'updateEntryRequest',
  DELETE_ENTRY_REQUEST: 'deleteEntryRequest',
} as const;

/** Repository test it() names */
export const ENTRY_REQUEST_REPO_IT_NAMES = {
  CREATE_APPLIES_ENCRYPTION: 'create applies encryption',
  FIND_BY_ID_RETURNS_DECRYPTED: 'findById returns decrypted entity',
  FIND_BY_IDS_RETURNS_MATCHING: 'findByIds returns matching entities',
  UPDATE_RETURNS_DECRYPTED: 'update encrypts the patch and returns the decrypted row',
  DELETE_RETURNS_DECRYPTED: 'delete returns the decrypted removed row',
  THROWS_ON_UNIQUE_VIOLATION: 'throws BusinessException on unique violation',
} as const;

/** Service test it() names */
export const ENTRY_REQUEST_SERVICE_IT_NAMES = {
  CREATES_WITH_ALL_FIELDS: 'creates an entry request with every field',
  CREATES_WITH_REQUIRED_ONLY: 'creates an entry request with only the required columns',
  OMITS_UNSENT_FIELDS: 'does not send fields that were absent from the body',
  THROWS_WHEN_REPOSITORY_THROWS: 'propagates repository failures',
  RETURNS_LIST_ALL: 'returns every entry request',
  RETURNS_SINGLE_BY_ID: 'returns the entry request for one id',
  THROWS_NOT_FOUND_BY_ID: 'throws ENTRY_REQUEST_NOT_FOUND when the id is missing',
  GET_BY_IDS_ALL_FOUND: 'returns a plain array when every id resolves',
  GET_BY_IDS_INVALID_TOKENS: 'lists invalid_id in unfound',
  GET_BY_IDS_NOT_FOUND: 'lists not_found for valid missing ids',
  GET_BY_IDS_MIXED: 'returns found and mixed unfound reasons',
  GET_BY_IDS_EMPTY: 'returns an empty array for an empty id list',
  GET_BY_IDS_DEDUPES: 'queries each unique id once',
  GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE: 'throws with unfound details when nothing resolves',
  UPDATES_ENTRY_REQUEST: 'applies a partial update and returns the stored row',
  UPDATE_CLEARS_WITH_NULL: 'passes an explicit null through as a cleared column',
  THROWS_NOT_FOUND_ON_UPDATE: 'throws ENTRY_REQUEST_NOT_FOUND when updating a missing id',
  DELETES_ENTRY_REQUEST: 'deletes and returns the removed row',
  THROWS_NOT_FOUND_ON_DELETE: 'throws ENTRY_REQUEST_NOT_FOUND when deleting a missing id',
} as const;

/** Controller test it() names */
export const ENTRY_REQUEST_CONTROLLER_IT_NAMES = {
  CREATE_DELEGATES: 'createEntryRequest delegates to service with body',
  FIND_ALL_DELEGATES: 'findAllEntryRequests delegates to service',
  GET_BY_ID_DELEGATES: 'findEntryRequestById delegates with id',
  GET_BY_IDS_USES_PARAM: 'getEntryRequestsByIds uses param ids',
  GET_BY_IDS_RETURNS_PARTIAL: 'getEntryRequestsByIds returns service result with found and unfound',
  UPDATE_DELEGATES: 'updateEntryRequest delegates with id and body',
  DELETE_DELEGATES: 'deleteEntryRequest delegates with id',
} as const;

/** Schema test it() names */
export const ENTRY_REQUEST_SCHEMA_IT_NAMES = {
  ACCEPTS_REQUIRED_ONLY: 'accepts a body with only id and the required columns',
  ACCEPTS_ALL_FIELDS: 'accepts every field',
  ACCEPTS_NULL_OPTIONAL: 'accepts null for nullable columns',
  REJECTS_MISSING_ID: 'rejects a body without an id',
  REJECTS_INVALID_ID: 'rejects an id with disallowed characters',
  REJECTS_MISSING_ID_NUMBER: 'rejects a body without id_number',
  REJECTS_MISSING_OWNER_PHONE: 'rejects a body without confirmation_owner_phone',
  REJECTS_NULL_REQUIRED: 'rejects null for a NOT NULL column',
  REJECTS_EMPTY_PATCH: 'rejects a patch with no fields',
  ACCEPTS_SINGLE_FIELD_PATCH: 'accepts a patch with one field',
  ACCEPTS_NULL_PATCH: 'accepts a patch that clears a nullable column with null',
} as const;
