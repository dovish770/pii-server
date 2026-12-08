import { ALLOWED_KEYS, KEY_NAMES, TYPE_OF_VALUE_NAMES } from "@constants/general.constants";
import { isPrimaryKeyField } from "./general.util";

const isAllowedKeyField = (key: string): boolean => {
  if (!key) {
    return false;
  }
  return (ALLOWED_KEYS as readonly string[]).includes(key) || isPrimaryKeyField(key);
};

// recursive function to mask the value
const maskValue = (value: unknown, key?: string): unknown => {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== TYPE_OF_VALUE_NAMES.OBJECT_NAME) {
    // Preserve allowed fields, mask everything else.
    return key && isAllowedKeyField(key) ? value : KEY_NAMES.MASKED_VALUE;
  }

  if (Array.isArray(value)) {
    return value.map((item) => maskValue(item));
  }

  const source = value as Record<string, unknown>;
  const result: Record<string, unknown> = {};

  for (const [fieldKey, fieldValue] of Object.entries(source)) {
    if (isAllowedKeyField(fieldKey)) {
      result[fieldKey] = fieldValue;
    } else {
      result[fieldKey] = maskValue(fieldValue, fieldKey);
    }
  }

  return result;
};

export const maskSensitive = <T>(input: T): T => {
  if (input === null || input === undefined) {
    return input;
  }

  // Top-level call does not have an associated key.
  return maskValue(input) as T;
};
// Route template (e.g. "/api/car/number/:vehicleNumber") so path params never reach the logs.
export const getSafeRequestPath = (request: { route?: { path?: unknown } }): string => {
  const routePath = request.route?.path;
  return typeof routePath === TYPE_OF_VALUE_NAMES.STRING_NAME
    ? (routePath as string)
    : KEY_NAMES.MASKED_VALUE;
};

const INLINE_ARRAY_PLACEHOLDER_PREFIX = '__INLINE_ARRAY_';
const LOG_INDENT_SPACES = 3;

const isPrimitiveArray = (value: unknown): value is unknown[] =>
  Array.isArray(value) &&
  value.every((item) => item === null || typeof item !== TYPE_OF_VALUE_NAMES.OBJECT_NAME);

/**
 * Pretty-prints a log payload, but keeps arrays of primitives (e.g. id lists) on one line
 * so a long list doesn't produce a log line per item.
 */
export const stringifyForLog = (payload: unknown): string => {
  const inlineArrays: string[] = [];
  const pretty = JSON.stringify(
    payload,
    (_key, value: unknown) => {
      if (!isPrimitiveArray(value)) {
        return value;
      }
      inlineArrays.push(JSON.stringify(value));
      return `${INLINE_ARRAY_PLACEHOLDER_PREFIX}${inlineArrays.length - 1}__`;
    },
    LOG_INDENT_SPACES,
  );
  return pretty.replace(
    new RegExp(`"${INLINE_ARRAY_PLACEHOLDER_PREFIX}(\\d+)__"`, 'g'),
    (_match, index: string) => inlineArrays[Number(index)],
  );
};
