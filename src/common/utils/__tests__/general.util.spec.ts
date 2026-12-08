/// <reference types="jest" />
import { stripHashFieldSuffixForDisplay } from '../general.util';

describe('stripHashFieldSuffixForDisplay', () => {
  it('removes HASH_FIELD_SUFFIX from the end of a field name', () => {
    expect(stripHashFieldSuffixForDisplay('phone_number_hash')).toBe(
      'phone_number',
    );
  });

  it('leaves names unchanged when they do not end with the hash suffix', () => {
    expect(stripHashFieldSuffixForDisplay('id')).toBe('id');
    expect(stripHashFieldSuffixForDisplay('email')).toBe('email');
  });
});
