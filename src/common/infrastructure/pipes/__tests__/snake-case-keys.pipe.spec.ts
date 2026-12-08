/// <reference types="jest" />
import type { ArgumentMetadata } from '@nestjs/common';
import { SnakeCaseKeysPipe } from '../snake-case-keys.pipe';

describe('SnakeCaseKeysPipe', () => {
  const pipe = new SnakeCaseKeysPipe();

  const bodyMeta: ArgumentMetadata = { type: 'body', metatype: Object, data: '' };
  const queryMeta: ArgumentMetadata = { type: 'query', metatype: Object, data: '' };
  const paramMeta: ArgumentMetadata = { type: 'param', metatype: String, data: 'id' };

  it('converts body keys to snake_case', () => {
    expect(
      pipe.transform({ userName: 'alice', phoneNumber: '1' }, bodyMeta),
    ).toEqual({ user_name: 'alice', phone_number: '1' });
  });

  it('converts query keys to snake_case', () => {
    expect(pipe.transform({ phoneNumber: '1' }, queryMeta)).toEqual({
      phone_number: '1',
    });
  });

  it('does not transform route params', () => {
    expect(pipe.transform('user_123', paramMeta)).toBe('user_123');
  });

  it('passes through primitives for body metadata', () => {
    expect(pipe.transform(true, bodyMeta)).toBe(true);
  });
});
