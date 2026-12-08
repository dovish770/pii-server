import { Inject, Injectable } from '@nestjs/common';
import { ENCRYPTION_PROVIDER_TOKEN, HASH_FIELD_SUFFIX } from '@constants/encryption.constants';
import { TYPE_OF_VALUE_NAMES } from '@constants/general.constants';
import { EncryptionProvider, EncryptableValue } from '@types&interfaces/encryption.types';
import { isPrimaryKeyField } from '@utils/general.util';

@Injectable()
export class EncryptionService {
  constructor(
    @Inject(ENCRYPTION_PROVIDER_TOKEN)
    private readonly provider: EncryptionProvider,
  ) { }

  encryptValue(value: string): string {
    return this.provider.encrypt(value);
  }

  decryptValue(value: string): string {
    return this.provider.decrypt(value);
  }

  encryptObject<T extends Record<string, EncryptableValue>>(obj: T): T {
    return this.processObject(obj, true) as T;
  }

  decryptObject<T extends Record<string, EncryptableValue>>(obj: T): T {
    return this.processObject(obj, false) as T;
  }

  /** Encrypting or Decrypting an object */
  private processObject(
    obj: Record<string, EncryptableValue>,
    encrypt: boolean,
  ): Record<string, EncryptableValue> {
    const result: Record<string, EncryptableValue> = {};
    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (isPrimaryKeyField(key) || key.endsWith(HASH_FIELD_SUFFIX)) {
        result[key] = value;
        continue;
      }

      result[key] = this.processValue(value, encrypt);
    }
    return result;
  }

  /** Encrypting or Decrypting a value */
  private processValue(value: EncryptableValue, encrypt: boolean): EncryptableValue {
    if (value === null) {
      return null;
    }
    if (typeof value === 'string') {
      return encrypt ? this.provider.encrypt(value) : this.provider.decrypt(value);
    }
    if (typeof value === TYPE_OF_VALUE_NAMES.NUMBER_NAME || typeof value === TYPE_OF_VALUE_NAMES.BOOLEAN_NAME) {
      return value;
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.processValue(item, encrypt));
    }
    if (typeof value === TYPE_OF_VALUE_NAMES.OBJECT_NAME && value !== null) {
      return this.processObject(value as Record<string, EncryptableValue>, encrypt);
    }
    return value;
  }
}
