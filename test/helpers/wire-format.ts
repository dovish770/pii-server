import { normalizeToCamelCase } from '@utils/case-keys.util';

/** Maps internal snake_case test payloads to the camelCase API wire format. */
export function toWireBody<T>(value: T): T {
  return normalizeToCamelCase(value) as T;
}
