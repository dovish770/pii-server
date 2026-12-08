import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@generatedClient';
import { AppConfig } from '@types&interfaces/config.types';
import { ConfigService } from '@nestjs/config';
import { CONFIG_KEYS } from '@constants/general.constants';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(configService: ConfigService<AppConfig>) {
    const adapter = new PrismaPg({ connectionString:  configService.getOrThrow<string>(CONFIG_KEYS.DATABASE_URL)});
    super({ adapter });
  }
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
