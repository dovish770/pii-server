/** Algorithm name for Node crypto (AES-256-GCM). */
export const ENCRYPTION_ALGORITHM = 'aes-256-gcm' as const;

/** UTF-8 encoding identifier. */
export const ENCODING_UTF8 = 'utf8' as const;

/** Suffix for searchable hash fields (e.g. phone → phoneHash). */
export const HASH_FIELD_SUFFIX = '_hash' as const;

/** Algorithm name for Node crypto (HMAC-SHA-256). */
export const HASH_SHA256 = 'sha256' as const;

/** Hex encoding for ciphertext and key. */
export const ENCODING_HEX = 'hex' as const;

/** base64 encoding for ciphertext and key. */
export const ENCODING_BASE64 = 'base64' as const;

/** IV length in bytes for AES block size. */
export const ENCRYPTION_IV_LENGTH_BYTES = 12 as const;

/** Key length in bytes for AES-256. */
export const ENCRYPTION_KEY_LENGTH_BYTES = 32 as const;

/** Auth Tag length in bytes */
export const AUTH_TAG_LENGTH = 16 as const;

/** Buffer encoding for input/output strings. */
export const BUFFER_ENCODING_INPUT = ENCODING_UTF8;

/** Buffer hash algorithm */
export const HASH_ALGORITHM = HASH_SHA256;

/** Injection token for the encryption provider (allows replacing implementation). */
export const ENCRYPTION_PROVIDER_TOKEN: unique symbol = Symbol('ENCRYPTION_PROVIDER');