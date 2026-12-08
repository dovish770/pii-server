import { getSafeRequestPath, maskSensitive, stringifyForLog } from '../logger.util';
import { KEY_NAMES } from '@constants/general.constants';

describe('maskSensitive', () => {
  it('keeps record ids and aggregate counters readable', () => {
    expect(
      maskSensitive({
        userId: 'u1',
        carId: 'c1',
        carRequestIds: ['r1', 'r2'],
        count: 2,
        succeeded: 1,
        failed: 1,
        found: 3,
        unfound: 0,
      }),
    ).toEqual({
      userId: 'u1',
      carId: 'c1',
      carRequestIds: ['r1', 'r2'],
      count: 2,
      succeeded: 1,
      failed: 1,
      found: 3,
      unfound: 0,
    });
  });

  it('masks PII fields, including id-like ones that are not our record keys', () => {
    expect(
      maskSensitive({
        phone_number: '0501234567',
        ownerPhone: '0501234567',
        counterparty_national_id: '123456789',
        nested: { user_name: 'jane', id: 'u1' },
      }),
    ).toEqual({
      phone_number: KEY_NAMES.MASKED_VALUE,
      ownerPhone: KEY_NAMES.MASKED_VALUE,
      counterparty_national_id: KEY_NAMES.MASKED_VALUE,
      nested: { user_name: KEY_NAMES.MASKED_VALUE, id: 'u1' },
    });
  });
});

describe('getSafeRequestPath', () => {
  it('returns the route template instead of the raw url', () => {
    expect(
      getSafeRequestPath({ route: { path: '/api/user/by-phone/:phoneNumber' } }),
    ).toBe('/api/user/by-phone/:phoneNumber');
  });

  it('returns the masked value when no route matched', () => {
    expect(getSafeRequestPath({})).toBe(KEY_NAMES.MASKED_VALUE);
  });
});

describe('maskSensitive', () => {
  it('keeps userIds visible', () => {
    expect(maskSensitive({ userIds: ['a', 'b'] })).toEqual({ userIds: ['a', 'b'] });
  });
});

describe('stringifyForLog', () => {
  it('pretty-prints objects but keeps primitive arrays inline', () => {
    const output = stringifyForLog({ ids: ['a', 'b'], nested: { count: 2 } });
    expect(output).toContain('"ids": ["a","b"]');
    expect(output).toContain('\n   "nested": {\n      "count": 2\n   }');
    expect(JSON.parse(output)).toEqual({ ids: ['a', 'b'], nested: { count: 2 } });
  });

  it('still expands arrays of objects', () => {
    const output = stringifyForLog({ items: [{ id: 'a' }] });
    expect(output).toContain('"items": [\n      {\n         "id": "a"\n      }\n   ]');
  });
});
