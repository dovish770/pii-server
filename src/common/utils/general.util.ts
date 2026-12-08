import { KEY_NAMES } from "@constants/general.constants";
import { HASH_FIELD_SUFFIX } from "@constants/encryption.constants";

/**
 * Removing the hash suffix from the field name
 */
export const stripHashFieldSuffixForDisplay = (field: string): string => {
  if (field.endsWith(HASH_FIELD_SUFFIX)) {
    return field.slice(0, -HASH_FIELD_SUFFIX.length);
  }
  return field;
};

/** Every table keys on `id`; primary keys are never encrypted or masked. */
export const isPrimaryKeyField = (key: string): boolean => {
  if (!key) {
    return false;
  }
  return key === KEY_NAMES.ID;
};
