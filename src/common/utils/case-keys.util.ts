import camelcaseKeys from 'camelcase-keys';
import snakecaseKeys from 'snakecase-keys';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function shouldTransformCase(value: unknown): boolean {
  return Array.isArray(value) || isPlainObject(value);
}

export function normalizeToSnakeCase(value: unknown): unknown {
  if (!shouldTransformCase(value)) {
    return value;
  }

  return snakecaseKeys(
    value as Record<string, unknown> | readonly Record<string, unknown>[],
    { deep: true },
  );
}

export function normalizeToCamelCase(value: unknown): unknown {
  if (!shouldTransformCase(value)) {
    return value;
  }

  return camelcaseKeys(
    value as Record<string, unknown> | readonly Record<string, unknown>[],
    { deep: true },
  );
}
