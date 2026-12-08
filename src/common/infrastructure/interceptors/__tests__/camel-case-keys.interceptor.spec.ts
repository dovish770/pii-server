/// <reference types="jest" />
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { lastValueFrom, of } from 'rxjs';
import { CamelCaseKeysInterceptor } from '../camel-case-keys.interceptor';

describe('CamelCaseKeysInterceptor', () => {
  const interceptor = new CamelCaseKeysInterceptor();

  const context = {} as ExecutionContext;

  function callWith(data: unknown): Promise<unknown> {
    const next: CallHandler = { handle: () => of(data) };
    return lastValueFrom(interceptor.intercept(context, next));
  }

  it('converts snake_case response objects to camelCase', async () => {
    await expect(
      callWith({ user_name: 'alice', phone_number: '1' }),
    ).resolves.toEqual({ userName: 'alice', phoneNumber: '1' });
  });

  it('converts arrays of objects', async () => {
    await expect(callWith([{ user_name: 'a' }])).resolves.toEqual([
      { userName: 'a' },
    ]);
  });

  it('leaves boolean primitives unchanged', async () => {
    await expect(callWith(true)).resolves.toBe(true);
    await expect(callWith(false)).resolves.toBe(false);
  });

  it('leaves numeric and string primitives unchanged', async () => {
    await expect(callWith(42)).resolves.toBe(42);
    await expect(callWith('ok')).resolves.toBe('ok');
  });
});
