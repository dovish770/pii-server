import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { AppModule } from 'src/app.module';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { setGlobals, setupGuardsAndSwagger } from '@utils/config.util';

export type E2eAppContext = {
  app: INestApplication;
  prisma: PrismaService;
  moduleFixture: TestingModule;
};

export async function createE2eApp(): Promise<E2eAppContext> {
  silenceAppLogger();

  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  setGlobals(app);
  setupGuardsAndSwagger(app);

  await app.init();

  return {
    app,
    prisma: app.get(PrismaService),
    moduleFixture,
  };
}

export async function closeE2eApp(context: E2eAppContext): Promise<void> {
  await context.app.close();
  jest.restoreAllMocks();
}

function silenceAppLogger(): void {
  jest.spyOn(AppLogger, 'http').mockImplementation(() => undefined);
  jest.spyOn(AppLogger, 'error').mockImplementation(() => undefined);
  jest.spyOn(AppLogger, 'event').mockImplementation(() => undefined);
  jest.spyOn(AppLogger, 'info').mockImplementation(() => undefined);
}
