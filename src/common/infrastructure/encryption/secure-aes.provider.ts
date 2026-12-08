import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import {
  AUTH_TAG_LENGTH,
  ENCRYPTION_ALGORITHM,
  BUFFER_ENCODING_INPUT,
  ENCRYPTION_IV_LENGTH_BYTES,
  ENCODING_BASE64,
  ENCODING_HEX,
} from '@constants/encryption.constants';
import { CONFIG_KEYS } from '@constants/general.constants';
import { AppConfig } from '@types&interfaces/config.types';
import { EncryptionProvider } from '@types&interfaces/encryption.types';
import { handleEncryptionError } from '@utils/errors.util';

@Injectable()
export class SecureAesProvider implements EncryptionProvider {
  private readonly key: Buffer;
  constructor(configService: ConfigService<AppConfig>) {
    const keyHex = configService.getOrThrow<string>(CONFIG_KEYS.ENCRYPTION_KEY);
    this.key = Buffer.from(keyHex, ENCODING_HEX);
  }

  encrypt(value: string): string {
    try {
      const iv = randomBytes(ENCRYPTION_IV_LENGTH_BYTES);
      const cipher = createCipheriv(
        ENCRYPTION_ALGORITHM,
        this.key,
        iv,
      );
      const encrypted = Buffer.concat([
        cipher.update(value, BUFFER_ENCODING_INPUT),
        cipher.final(),
      ]);
      const authTag = cipher.getAuthTag();
      return Buffer.concat([iv, authTag, encrypted]).toString(
        ENCODING_BASE64,
      );
    } catch (error: unknown) {
      handleEncryptionError(error);
    }
  }

  decrypt(value: string): string {
    try {
      const data = Buffer.from(value, ENCODING_BASE64);

      const iv = data.subarray(0, ENCRYPTION_IV_LENGTH_BYTES);
      const authTag = data.subarray(ENCRYPTION_IV_LENGTH_BYTES, ENCRYPTION_IV_LENGTH_BYTES + AUTH_TAG_LENGTH);
      const encryptedValue = data.subarray(ENCRYPTION_IV_LENGTH_BYTES + AUTH_TAG_LENGTH);

      const decipher = createDecipheriv(
        ENCRYPTION_ALGORITHM,
        this.key,
        iv,
      );

      decipher.setAuthTag(authTag);

      const decryptedValue = Buffer.concat([
        decipher.update(encryptedValue),
        decipher.final(),
      ]);

      return decryptedValue.toString(BUFFER_ENCODING_INPUT);
    } catch (error: unknown) {
      handleEncryptionError(error);
    }
  }
}
