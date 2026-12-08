export const KEY_NAMES = {
  ID: 'id',
  COUNT: 'count',
  TIMESTAMP: 'timestamp',
  ZOD_ERROR: 'ZodError',
  MASKED_VALUE: '***MASKED***',
  IS_EXISTS: 'isExists',
  IS_PHONE: 'isPhone',
  WHERE: 'where',
  PII_SERVER: 'pii-server',
  AUTH: 'auth',
  PRODUCTION: 'production',
  DEVELOPMENT: 'development',
  X_FORWARDED_FOR: 'x-forwarded-for',
  USER_ID: 'userId',
  USER_IDS: 'userIds',
  CAR_ID: 'carId',
  CAR_IDS: 'carIds',
  CAR_REQUEST_ID: 'carRequestId',
  CAR_REQUEST_IDS: 'carRequestIds',
  ENTRY_REQUEST_ID: 'entryRequestId',
  ENTRY_REQUEST_IDS: 'entryRequestIds',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  FOUND: 'found',
  UNFOUND: 'unfound',
} as const;

/**
 * Keys `maskSensitive` leaves readable in logs. Everything else is masked.
 * Kept as an explicit list on purpose: a suffix rule like "ends with Id" would also
 * expose `counterparty_national_id` (a counterparty's government id), which is real PII.
 */
export const ALLOWED_KEYS = [
  KEY_NAMES.COUNT,
  KEY_NAMES.IS_EXISTS,
  KEY_NAMES.IS_PHONE,
  KEY_NAMES.USER_ID,
  KEY_NAMES.USER_IDS,
  KEY_NAMES.CAR_ID,
  KEY_NAMES.CAR_IDS,
  KEY_NAMES.CAR_REQUEST_ID,
  KEY_NAMES.CAR_REQUEST_IDS,
  KEY_NAMES.ENTRY_REQUEST_ID,
  KEY_NAMES.ENTRY_REQUEST_IDS,
  KEY_NAMES.SUCCEEDED,
  KEY_NAMES.FAILED,
  KEY_NAMES.FOUND,
  KEY_NAMES.UNFOUND,
] as const;

export const DEFAULT_PORT = 3000 as const;

export const APP_ENV_FILE_PATH = '.env' as const;

export const STACK_LINE_REGEX = /^\s*at\s+(?:(?<functionName>.+?)\s+\()?(?<filePath>.+?):(?<lineNumber>\d+):\d+\)?$/;

export const NANOSECONDS_PER_MILLISECOND = 1_000_000;

export const TYPE_OF_VALUE_NAMES = {
  OBJECT_NAME: 'object',
  BOOLEAN_NAME: 'boolean',
  NUMBER_NAME: 'number',
  STRING_NAME: 'string',
  TRUE: 'true',
  FALSE: 'false',
} as const

export const MESSAGES = {
  LOGGING_INFRASTRUCTURE_INITIALIZED: 'Elastic logging initialized.',
  AUTH_FAILED: 'Authentication failed.',
  LOGGING_INFRASTRUCTURE_FAILED: 'Elasticsearch not reachable. check your elasticsearch configuration, or internet connection.',
  LOGGING_INFRASTRUCTURE_TRANSPORT_FAILED: 'Error during Elastic transport.',
  NEST_BOOTSTRAP_FAILED: 'Error during NestJS application bootstrap:',
  HTTP_REQUEST_COMPLETED_MESSAGE: 'HTTP request completed.',
  SERVER_RUNNING_MESSAGE: 'Server is running on port.',
  SWAGGER_SETUP_MESSAGE: 'Swagger has been setup.',
  API_PROTECTED_N_CORS_MESSAGE: 'API has been protected with StaticTokenAuthGuard and CORS has been setup.',
  UPDATE_AT_LEAST_ONE_FIELD:
    'At least one field must be provided for a partial update.',
  HELLO_WORLD: 'hello world',
} as const;

/** Environment variable key names. All ENV access must use these constants. */
export const CONFIG_KEYS = {
  ENVIRONMENT: 'ENVIRONMENT',
  ALLOWED_ORIGIN: 'ALLOWED_ORIGIN',
  ELASTIC_API_KEY: 'ELASTIC_API_KEY',
  API_AUTH_TOKEN: 'API_AUTH_TOKEN',
  ENCRYPTION_KEY: 'ENCRYPTION_KEY',
  ELASTIC_URL: 'ELASTIC_URL',
  HASH_KEY: "HASH_KEY",
  REQUESTLY_INDEX: 'REQUESTLY_INDEX',
  DATABASE_URL: 'DATABASE_URL',
  PORT: 'PORT',
  ALLOWED_IP: 'ALLOWED_IP',
} as const;
