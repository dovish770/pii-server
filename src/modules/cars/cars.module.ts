import { Module } from '@nestjs/common';
import { EncryptionModule } from '@infrastructure/encryption/encryption.module';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { CarsRepository } from './repository/cars.repository';
import { CarsController } from './cars.controller';
import { CarsService } from './cars.service';

@Module({
  imports: [EncryptionModule],
  controllers: [CarsController],
  providers: [
    HashService,
    {
      provide: CarsRepository,
      useFactory: (
        prisma: PrismaService,
        encryptionService: EncryptionService,
        hashService: HashService,
      ) => new CarsRepository(prisma.cars, encryptionService, hashService),
      inject: [PrismaService, EncryptionService, HashService],
    },
    CarsService,
  ],
  exports: [CarsService],
})
export class CarsModule {}
