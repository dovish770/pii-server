import { Global, Module } from '@nestjs/common';
import { EncryptionService } from './encryption.service';
import { SecureAesProvider } from './secure-aes.provider';
import { ENCRYPTION_PROVIDER_TOKEN } from '@constants/encryption.constants';

@Global()
@Module({
  providers: [
    {
      provide: ENCRYPTION_PROVIDER_TOKEN,
      useClass: SecureAesProvider,
    },
    EncryptionService,
  ],
  exports: [EncryptionService],
})
export class EncryptionModule { }
