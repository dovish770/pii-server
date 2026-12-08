/** User test IDs */
export const TEST_IDS = {
  ONE: '1',
  TWO: '2',
  ID1: 'id1',
  MISSING: '999',
} as const;

/** User names / usernames used in tests */
export const TEST_USER_NAMES = {
  U: 'u',
  U2: 'u2',
  ALICE: 'alice',
  FULL: 'Moshe Chaim Cohen',
  FULL_FIRST: 'Moshe Chaim',
  FULL_LAST: 'Cohen',
  TWO_WORDS: 'Dana Levi',
  TWO_WORDS_FIRST: 'Dana',
  TWO_WORDS_LAST: 'Levi',
  MESSY_WHITESPACE: '  Moshe 	 Chaim   Cohen  ',
  BLANK: '   ',
  THREE_WORDS_LAST_TWO: ['Chaim', 'Cohen'],
  REPEATED_WORDS: 'Cohen Cohen',
} as const;

/** Phone numbers used in tests */
export const TEST_PHONE_NUMBERS = {
  P: 'p',
  HP: 'hp',
  PLUS_1: '+1',
  PLUS_123: '+123',
  LOCAL: '0501234567',
  INTERNATIONAL: '+972501234567',
  PADDED_LOCAL: ' 0501234567 ',
  WITH_DASHES: '050-1234567',
  TOO_SHORT: '123456',
} as const;

/** Hash values / prefixes used in repository tests */
export const TEST_HASH = {
  PREFIX: 'hash_',
  H1: 'h1',
  H2: 'h2',
  H: 'h',
  HU: 'hu',
  HASH_ALICE: 'hash_alice',
} as const;

/** Prisma error code used in tests */
export const TEST_PRISMA_CODE = {
  UNIQUE_VIOLATION: 'P2002',
} as const;

/** Model/response field names (for test data shapes) */
export const USER_FIELDS = {
  ID: 'id',
  USER_NAME: 'user_name',
  PHONE_NUMBER: 'phone_number',
  USER_NAME_HASH: 'user_name_hash',
  PHONE_NUMBER_HASH: 'phone_number_hash',
  FIRST_NAME_HASH: 'first_name_hash',
  LAST_NAME_HASH: 'last_name_hash',
} as const;

/** Describe block names */
export const DESCRIBE_NAMES = {
  USER_REPOSITORY: 'UsersRepository',
  USER_SERVICE: 'UsersService',
  USER_CONTROLLER: 'UsersController',
  CREATE_USER: 'createUser',
  FIND_ALL: 'findAll',
  GET_USER_BY_ID: 'getUserById',
  FIND_BY_PHONE: 'findByPhone',
  UPDATE_USER: 'updateUser',
  DELETE_USER: 'deleteUser',
  UPSERT_USERS_BULK: 'upsertUsersBulk',
  GET_USERS_BY_IDS: 'getUsersByIds',
  SPLIT_USER_NAME: 'splitUserName',
  IS_PHONE_NUMBER: 'isPhoneNumber',
  GET_NAME_SEARCH_WORDS: 'getNameSearchWords',
  GET_USER_IDS_BY_KEY: 'getUserIdsByKey',
} as const;

/** splitUserName test it() names */
export const SPLIT_USER_NAME_IT_NAMES = {
  LAST_WORD_IS_LAST_NAME: 'uses the last word as the last name and the rest as the first name',
  TWO_WORDS: 'splits a two-word name into one first and one last name',
  NORMALIZES_WHITESPACE: 'ignores surrounding and repeated whitespace',
  SINGLE_WORD_IS_NULL: 'returns null for a single-word name',
  BLANK_IS_NULL: 'returns null for a blank name',
} as const;

/** isPhoneNumber test it() names */
export const IS_PHONE_NUMBER_IT_NAMES = {
  ACCEPTS_LOCAL: 'accepts a local digits-only phone number',
  ACCEPTS_INTERNATIONAL: 'accepts a phone number with a leading +',
  IGNORES_SURROUNDING_WHITESPACE: 'ignores surrounding whitespace',
  REJECTS_NAME: 'rejects a name',
  REJECTS_NON_DIGITS: 'rejects a value with separators between the digits',
  REJECTS_TOO_SHORT: 'rejects too few digits',
} as const;

/** getNameSearchWords test it() names */
export const GET_NAME_SEARCH_WORDS_IT_NAMES = {
  SINGLE_WORD: 'returns a single word as is',
  TWO_WORDS: 'returns both words of a two-word name',
  KEEPS_LAST_TWO: 'keeps only the last two words of a longer name',
  NORMALIZES_WHITESPACE: 'ignores surrounding and repeated whitespace',
} as const;

/** Repository test it() names */
export const REPO_IT_NAMES = {
  CREATE_APPLIES_ENCRYPTION_AND_HASHING: 'create applies encryption and hashing',
  UPDATE_APPLIES_HASHING: 'update applies hashing for hashable fields',
  FIND_UNIQUE_RETURNS_DECRYPTED: 'findUnique returns decrypted entity',
  FIND_BY_USER_NAME_HASHED_LOOKUP: 'findByUserName uses hashed lookup',
  FIND_BY_USER_NAME_RETURNS_FIRST_MATCH: 'findByUserName returns the first match, since user names are not unique',
  THROWS_ON_UNIQUE_VIOLATION: 'throws BusinessException on unique violation',
  CREATE_HASHES_NAME_PARTS: 'create stores first/last name hashes of a multi-word user name',
  CREATE_SINGLE_WORD_NAME_PARTS_NULL: 'create stores null first/last name hashes for a single-word user name',
  UPDATE_HASHES_NAME_PARTS: 'update recomputes first/last name hashes when user_name changes',
  UPDATE_WITHOUT_NAME_KEEPS_NAME_PARTS: 'update without user_name does not touch first/last name hashes',
  SET_NAME_PART_HASHES_WRITES_ONLY_HASHES: 'setUserNamePartHashes writes only the two name-part hashes',
  FIND_IDS_BY_PHONE_HASHED_LOOKUP: 'findIdsByPhoneNumber matches phone_number_hash and selects only ids',
  FIND_IDS_BY_NAME_HASHED_LOOKUP:
    'findIdsByName matches each word on first/last name hashes and the full name on user_name_hash',
  FIND_IDS_BY_NAME_DEDUPES_WORDS: 'findIdsByName hashes a repeated word once',
  FIND_IDS_BY_EXACT_NAME_HASHED_LOOKUP:
    'findIdsByExactName matches first+last in both orders, both words as first name, and the full name',
} as const;

/** Service test it() names */
export const SERVICE_IT_NAMES = {
  RETURNS_CREATE_RESPONSE_NO_HASH: 'returns create response and does not expose hash fields',
  RETURNS_USER_WHEN_FOUND_BY_ID: 'returns user when found by id',
  THROWS_USER_NOT_FOUND: 'throws BusinessException with USER_NOT_FOUND when user missing',
  RETURNS_USER_WHEN_FOUND_BY_PHONE: 'returns user when found by phone number',
  RETURNS_FALSE_WHEN_PHONE_NOT_FOUND: 'returns false when no user matches the phone number',
  RETURNS_ALL_USERS: 'returns all users without hash fields',
  UPDATES_USER: 'updates user with partial fields',
  THROWS_NOT_FOUND_ON_UPDATE: 'throws when updating missing user',
  DELETES_USER: 'deletes user and returns snapshot',
  THROWS_NOT_FOUND_ON_DELETE: 'throws when deleting missing user',
  UPSERT_BULK_CREATES_AND_UPDATES: 'creates missing users and updates existing ones, returning succeeded/failed counts',
  UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE: 'reports per-id failures in failedUsers when one item throws, without aborting the rest',
  GET_BY_IDS_ALL_FOUND: 'returns a plain array when every id resolves',
  GET_BY_IDS_NOT_FOUND: 'lists not_found for missing ids',
  GET_BY_IDS_EMPTY: 'returns an empty array for an empty id list',
  GET_BY_IDS_DEDUPES: 'queries each unique id once',
  GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE: 'throws with unfound details when nothing resolves',
  GET_IDS_BY_KEY_PHONE: 'searches only by phone number when the key is a phone number',
  GET_IDS_BY_KEY_NAME: 'searches by the last two words and the full key when the key is a name',
  GET_IDS_BY_KEY_EXACT_MATCH: 'returns the exact two-word matches without the fallback search',
  GET_IDS_BY_KEY_FALLBACK:
    'falls back to matching any word on first/last name when there is no exact match',
  GET_IDS_BY_KEY_SINGLE_WORD: 'searches a single word on name parts and on the full user name',
  GET_IDS_BY_KEY_TRIMS: 'trims the key before searching',
  GET_IDS_BY_KEY_EMPTY: 'returns an empty array when nothing matches',
} as const;

/** Controller test it() names */
export const CONTROLLER_IT_NAMES = {
  CREATE_USER_DELEGATES: 'createUser delegates to service and returns result',
  GET_USER_BY_ID_USES_PARAM_ID: 'getUserById uses param id',
  FIND_BY_PHONE_USES_PARAM: 'findByPhone uses param phoneNumber',
  FIND_ALL_DELEGATES: 'findAllUsers delegates to service',
  UPDATE_USER_DELEGATES: 'updateUser delegates with id and body',
  DELETE_USER_DELEGATES: 'deleteUser delegates with id',
  UPSERT_BULK_DELEGATES: 'upsertUsersBulk delegates to service',
  GET_BY_IDS_USES_PARAM: 'getUsersByIds uses param ids',
  GET_BY_IDS_RETURNS_PARTIAL: 'getUsersByIds returns service result with found and unfound',
  GET_IDS_BY_KEY_USES_PARAM: 'getUserIdsByKey uses param value and returns the ids',
} as const;
