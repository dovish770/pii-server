import { APP_ENV_FILE_PATH } from '@constants/general.constants';
import { EncryptionModule } from '@infrastructure/encryption';
import { AllExceptionsFilter } from '@infrastructure/filters/all-exceptions.filter';
import { StaticTokenAuthGuard } from '@infrastructure/guards/static-token-auth.guard';
import { IpAllowlistGuard } from '@infrastructure/guards/ip-allow-list.guard';
import { CamelCaseKeysInterceptor } from '@infrastructure/interceptors/camel-case-keys.interceptor';
import { LoggingInterceptor } from '@infrastructure/interceptors/logging.interceptor';
import { SnakeCaseKeysPipe } from '@infrastructure/pipes/snake-case-keys.pipe';
import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from '@utils/config.util';
import { UsersModule } from 'src/modules/users/users.module';
import { CarsModule } from 'src/modules/cars/cars.module';
import { CarRequestsModule } from 'src/modules/car-requests/car-requests.module';
import { EntryRequestsModule } from 'src/modules/entry-requests/entry-requests.module';
import { HealthModule } from 'src/modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: APP_ENV_FILE_PATH,
      validationSchema: envValidationSchema
    }),
    CarsModule,
    UsersModule,
    PrismaModule,
    CarRequestsModule,
    EntryRequestsModule,
    EncryptionModule,
    HealthModule,
  ],
  providers: [
    SnakeCaseKeysPipe,
    LoggingInterceptor,
    CamelCaseKeysInterceptor,
    AllExceptionsFilter,
    StaticTokenAuthGuard,
    IpAllowlistGuard,
  ],
})
export class AppModule {}
