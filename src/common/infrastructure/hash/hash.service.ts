import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import {
  ENCODING_BASE64,
  BUFFER_ENCODING_INPUT,
  HASH_ALGORITHM
} from '@constants/encryption.constants';
import { CONFIG_KEYS } from '@constants/general.constants';
import { AppConfig } from '@types&interfaces/config.types';

@Injectable()
export class HashService {
  private readonly key: Buffer;

  constructor(configService: ConfigService<AppConfig>) {
    const keyValue = configService.getOrThrow<string>(CONFIG_KEYS.HASH_KEY);
    this.key = Buffer.from(keyValue, BUFFER_ENCODING_INPUT);
  }

  hash(value: string): string {
    const hmac = createHmac(HASH_ALGORITHM, this.key);

    hmac.update(value, BUFFER_ENCODING_INPUT);

    return hmac.digest(ENCODING_BASE64);
  }
};



