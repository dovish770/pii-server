import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { CONFIG_KEYS, MESSAGES } from '@constants/general.constants';
import { AppConfig } from '@types&interfaces/config.types';
import { setGlobals, setupGuardsAndSwagger, setupLoggingInfrastructure } from '@utils/config.util';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { LOG_SOURCES } from '@constants/logger.constants';

export async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService<AppConfig>);

  setGlobals(app);
  setupGuardsAndSwagger(app);
  await setupLoggingInfrastructure(configService);

  const port = configService.getOrThrow<number>(CONFIG_KEYS.PORT);

  await app.listen(port);
  AppLogger.info(MESSAGES.SERVER_RUNNING_MESSAGE, {
    component: LOG_SOURCES.SYSTEM,
    port,
  });
}
