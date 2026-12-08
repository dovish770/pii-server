/// <reference types="jest" />
import {
  normalizeToCamelCase,
  normalizeToSnakeCase,
  shouldTransformCase,
} from '../case-keys.util';

describe('shouldTransformCase', () => {
  it('returns true for plain objects and arrays', () => {
    expect(shouldTransformCase({})).toBe(true);
    expect(shouldTransformCase([])).toBe(true);
    expect(shouldTransformCase([{ id: '1' }])).toBe(true);
  });

  it('returns false for primitives', () => {
    expect(shouldTransformCase(true)).toBe(false);
    expect(shouldTransformCase(false)).toBe(false);
    expect(shouldTransformCase(42)).toBe(false);
    expect(shouldTransformCase('hello')).toBe(false);
    expect(shouldTransformCase(null)).toBe(false);
    expect(shouldTransformCase(undefined)).toBe(false);
  });
});

describe('normalizeToSnakeCase', () => {
  it('converts camelCase keys in nested objects', () => {
    expect(
      normalizeToSnakeCase({
        userName: 'alice',
        phoneNumber: '0501234567',
        nested: { innerKey: 1 },
      }),
    ).toEqual({
      user_name: 'alice',
      phone_number: '0501234567',
      nested: { inner_key: 1 },
    });
  });

  it('converts each object in a root-level array', () => {
    expect(
      normalizeToSnakeCase([
        { userName: 'a', phoneNumber: '1' },
        { userName: 'b', phoneNumber: '2' },
      ]),
    ).toEqual([
      { user_name: 'a', phone_number: '1' },
      { user_name: 'b', phone_number: '2' },
    ]);
  });

  it('leaves primitives unchanged', () => {
    expect(normalizeToSnakeCase(true)).toBe(true);
    expect(normalizeToSnakeCase('text')).toBe('text');
    expect(normalizeToSnakeCase(null)).toBe(null);
  });

  it('leaves already snake_case keys stable', () => {
    expect(normalizeToSnakeCase({ user_name: 'alice' })).toEqual({
      user_name: 'alice',
    });
  });

  it('lowercases an uppercase ID suffix', () => {
    for (const key of [
      'counterpartyNationalID',
      'counterpartyNationalId',
      'counterparty_national_ID',
      'counterparty_national_id',
    ]) {
      expect(normalizeToSnakeCase([{ [key]: 'CP-1' }])).toEqual([
        { counterparty_national_id: 'CP-1' },
      ]);
    }
  });
});

describe('normalizeToCamelCase', () => {
  it('converts snake_case keys in nested objects', () => {
    expect(
      normalizeToCamelCase({
        user_name: 'alice',
        phone_number: '0501234567',
        cars_request: { plate_number: '123' },
      }),
    ).toEqual({
      userName: 'alice',
      phoneNumber: '0501234567',
      carsRequest: { plateNumber: '123' },
    });
  });

  it('converts each object in a root-level array', () => {
    expect(
      normalizeToCamelCase([{ user_name: 'a' }, { user_name: 'b' }]),
    ).toEqual([{ userName: 'a' }, { userName: 'b' }]);
  });

  it('leaves primitives unchanged', () => {
    expect(normalizeToCamelCase(false)).toBe(false);
    expect(normalizeToCamelCase(0)).toBe(0);
  });

  it('round-trips with normalizeToSnakeCase', () => {
    const input = {
      userName: 'bob',
      entryConfirmationRequest: { idNumber: '99' },
    };
    expect(normalizeToCamelCase(normalizeToSnakeCase(input))).toEqual(input);
  });
});
