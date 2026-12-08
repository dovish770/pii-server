import { Module } from '@nestjs/common';
import { EncryptionModule } from '@infrastructure/encryption/encryption.module';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { UsersRepository } from './repository/users.repository';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [EncryptionModule],
  controllers: [UsersController],
  providers: [
    HashService,
    {
      provide: UsersRepository,
      useFactory: (
        prisma: PrismaService,
        encryptionService: EncryptionService,
        hashService: HashService,
      ) => new UsersRepository(prisma.users, encryptionService, hashService),
      inject: [PrismaService, EncryptionService, HashService],
    },
    UsersService,
  ],
  exports: [UsersService],
})
export class UsersModule {}
