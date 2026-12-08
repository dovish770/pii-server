import { Module } from '@nestjs/common';
import { EncryptionModule } from '@infrastructure/encryption/encryption.module';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { EntryRequestsRepository } from './repository/entry-requests.repository';
import { EntryRequestsController } from './entry-requests.controller';
import { EntryRequestsService } from './entry-requests.service';

@Module({
  imports: [EncryptionModule],
  controllers: [EntryRequestsController],
  providers: [
    HashService,
    {
      provide: EntryRequestsRepository,
      useFactory: (
        prisma: PrismaService,
        encryptionService: EncryptionService,
        hashService: HashService,
      ) =>
        new EntryRequestsRepository(
          prisma.entryConfirmationRequest,
          encryptionService,
          hashService,
        ),
      inject: [PrismaService, EncryptionService, HashService],
    },
    EntryRequestsService,
  ],
  exports: [EntryRequestsService],
})
export class EntryRequestsModule { }
