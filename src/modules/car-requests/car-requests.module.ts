import { Module } from '@nestjs/common';
import { EncryptionModule } from '@infrastructure/encryption/encryption.module';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { CarRequestsRepository } from './repository/car-requests.repository';
import { CarRequestsController } from './car-requests.controller';
import { CarRequestsService } from './car-requests.service';

@Module({
  imports: [EncryptionModule],
  controllers: [CarRequestsController],
  providers: [
    HashService,
    {
      provide: CarRequestsRepository,
      useFactory: (
        prisma: PrismaService,
        encryptionService: EncryptionService,
        hashService: HashService,
      ) =>
        new CarRequestsRepository(
          prisma.carsRequests,
          encryptionService,
          hashService,
        ),
      inject: [PrismaService, EncryptionService, HashService],
    },
    CarRequestsService,
  ],
  exports: [CarRequestsService],
})
export class CarRequestsModule { }
