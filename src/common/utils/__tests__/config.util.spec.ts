/// <reference types="jest" />
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';
import { SwaggerModule } from '@nestjs/swagger';
import {
  envValidationSchema,
  setupGuardsAndSwagger,
  setupLoggingInfrastructure,
} from '../config.util';
import { CONFIG_KEYS, KEY_NAMES, MESSAGES } from '@constants/general.constants';
import { ENCRYPTION_KEY_LENGTH_BYTES } from '@constants/encryption.constants';
import type { AppConfig } from '@types&interfaces/config.types';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { StaticTokenAuthGuard } from '@infrastructure/guards/static-token-auth.guard';
import { LOG_SOURCES } from '@constants/logger.constants';

jest.mock('@elastic/elasticsearch', () => ({
  Client: jest.fn(),
}));

jest.mock('@nestjs/swagger', () => ({
  DocumentBuilder: jest.fn().mockImplementation(() => ({
    setTitle: jest.fn().mockReturnThis(),
    setDescription: jest.fn().mockReturnThis(),
    setVersion: jest.fn().mockReturnThis(),
    addBearerAuth: jest.fn().mockReturnThis(),
    addSecurityRequirements: jest.fn().mockReturnThis(),
    build: jest.fn(() => ({})),
  })),
  SwaggerModule: {
    createDocument: jest.fn(() => ({ paths: {} })),
    setup: jest.fn(),
  },
}));

const hexKey = 'a'.repeat(ENCRYPTION_KEY_LENGTH_BYTES * 2);

const validEnv = {
  [CONFIG_KEYS.ELASTIC_URL]: 'https://elastic.example:9200',
  [CONFIG_KEYS.ELASTIC_API_KEY]: 'key',
  [CONFIG_KEYS.REQUESTLY_INDEX]: 'idx',
  [CONFIG_KEYS.ENCRYPTION_KEY]: hexKey,
  [CONFIG_KEYS.HASH_KEY]: 'hash',
  [CONFIG_KEYS.PORT]: 3000,
  [CONFIG_KEYS.DATABASE_URL]: 'postgresql://localhost/db',
  [CONFIG_KEYS.API_AUTH_TOKEN]: 'token',
  [CONFIG_KEYS.ALLOWED_ORIGIN]: 'https://app.example',
  [CONFIG_KEYS.ENVIRONMENT]: KEY_NAMES.DEVELOPMENT,
};

describe('envValidationSchema', () => {
  it('accepts development and production ENVIRONMENT', () => {
    for (const env of [KEY_NAMES.DEVELOPMENT, KEY_NAMES.PRODUCTION]) {
      const { error } = envValidationSchema.validate({
        ...validEnv,
        [CONFIG_KEYS.ENVIRONMENT]: env,
      });
      expect(error).toBeUndefined();
    }
  });

  it('rejects ENVIRONMENT outside allowed values', () => {
    const { error } = envValidationSchema.validate({
      ...validEnv,
      [CONFIG_KEYS.ENVIRONMENT]: 'staging',
    });
    expect(error).toBeDefined();
    expect(error?.message).toMatch(/ENVIRONMENT/i);
  });

  it('accepts optional empty ALLOWED_IP', () => {
    const { error } = envValidationSchema.validate({
      ...validEnv,
      [CONFIG_KEYS.ALLOWED_IP]: '',
    });
    expect(error).toBeUndefined();
  });

  it('rejects ENCRYPTION_KEY with wrong length', () => {
    const { error } = envValidationSchema.validate({
      ...validEnv,
      [CONFIG_KEYS.ENCRYPTION_KEY]: 'aa',
    });
    expect(error).toBeDefined();
  });
});

describe('setupLoggingInfrastructure', () => {
  const MockClient = Client as unknown as jest.Mock;
  let registerElasticSpy: jest.SpyInstance;
  let infoSpy: jest.SpyInstance;

  beforeEach(() => {
    MockClient.mockClear();
    registerElasticSpy = jest
      .spyOn(AppLogger, 'registerElastic')
      .mockImplementation(() => undefined);
    infoSpy = jest.spyOn(AppLogger, 'info').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('registers elastic transport when ping succeeds', async () => {
    const ping = jest.fn().mockResolvedValue(true);
    const close = jest.fn().mockResolvedValue(undefined);
    MockClient.mockImplementation(() => ({
      ping,
      close,
    }));

    const configService = {
      getOrThrow: (key: string) => {
        if (key === CONFIG_KEYS.ELASTIC_URL) {
          return 'https://e:9200';
        }
        if (key === CONFIG_KEYS.ELASTIC_API_KEY) {
          return 'k';
        }
        if (key === CONFIG_KEYS.REQUESTLY_INDEX) {
          return 'i';
        }
        throw new Error(key);
      },
    } as unknown as ConfigService<AppConfig>;

    await setupLoggingInfrastructure(configService);

    expect(ping).toHaveBeenCalled();
    expect(registerElasticSpy).toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalledWith(
      MESSAGES.LOGGING_INFRASTRUCTURE_INITIALIZED,
      expect.objectContaining({ component: LOG_SOURCES.SYSTEM }),
    );
  });

  it('closes the client and throws when ping fails', async () => {
    const ping = jest.fn().mockRejectedValue(new Error('no route'));
    const close = jest.fn().mockResolvedValue(undefined);
    MockClient.mockImplementation(() => ({
      ping,
      close,
    }));

    const configService = {
      getOrThrow: (key: string) => {
        if (key === CONFIG_KEYS.ELASTIC_URL) {
          return 'https://e:9200';
        }
        if (key === CONFIG_KEYS.ELASTIC_API_KEY) {
          return 'k';
        }
        if (key === CONFIG_KEYS.REQUESTLY_INDEX) {
          return 'i';
        }
        throw new Error(key);
      },
    } as unknown as ConfigService<AppConfig>;

    await expect(setupLoggingInfrastructure(configService)).rejects.toThrow(
      /no route/,
    );
    expect(close).toHaveBeenCalled();
  });
});

describe('setupGuardsAndSwagger', () => {
  let infoSpy: jest.SpyInstance;
  const swaggerModuleMock = SwaggerModule as unknown as {
    setup: jest.Mock;
    createDocument: jest.Mock;
  };
  const swaggerSetup = swaggerModuleMock.setup;
  const swaggerCreateDocument = swaggerModuleMock.createDocument;

  beforeEach(() => {
    infoSpy = jest.spyOn(AppLogger, 'info').mockImplementation(() => undefined);
    swaggerCreateDocument.mockReturnValue({ paths: {} });
    swaggerSetup.mockClear();
    swaggerCreateDocument.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sets up Swagger in development without global auth guard', () => {
    const useGlobalGuards = jest.fn();
    const enableCors = jest.fn();
    const mockGuard = { canActivate: jest.fn() };

    const configService = {
      getOrThrow: (key: string) => {
        if (key === CONFIG_KEYS.ENVIRONMENT) {
          return KEY_NAMES.DEVELOPMENT;
        }
        throw new Error(key);
      },
    };

    const app = {
      get: jest.fn((token: unknown) => {
        if (token === ConfigService) {
          return configService;
        }
        if (token === StaticTokenAuthGuard) {
          return mockGuard;
        }
        throw new Error(String(token));
      }),
      useGlobalGuards,
      enableCors,
    };

    setupGuardsAndSwagger(app as never);

    expect(useGlobalGuards).not.toHaveBeenCalled();
    expect(enableCors).not.toHaveBeenCalled();
    expect(swaggerSetup).toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalledWith(
      MESSAGES.SWAGGER_SETUP_MESSAGE,
      expect.any(Object),
    );
  });

  it('enables static token guard and CORS in production', () => {
    swaggerSetup.mockClear();

    const useGlobalGuards = jest.fn();
    const enableCors = jest.fn();
    const mockGuard = { canActivate: jest.fn() };

    const configService = {
      getOrThrow: (key: string) => {
        if (key === CONFIG_KEYS.ENVIRONMENT) {
          return KEY_NAMES.PRODUCTION;
        }
        if (key === CONFIG_KEYS.ALLOWED_ORIGIN) {
          return 'https://trusted.example';
        }
        throw new Error(key);
      },
    };

    const app = {
      get: jest.fn((token: unknown) => {
        if (token === ConfigService) {
          return configService;
        }
        if (token === StaticTokenAuthGuard) {
          return mockGuard;
        }
        throw new Error(String(token));
      }),
      useGlobalGuards,
      enableCors,
    };

    setupGuardsAndSwagger(app as never);

    expect(swaggerSetup).not.toHaveBeenCalled();
    expect(useGlobalGuards).toHaveBeenCalledWith(mockGuard);
    expect(enableCors).toHaveBeenCalledWith({
      origin: 'https://trusted.example',
      credentials: true,
    });
    expect(infoSpy).toHaveBeenCalledWith(
      MESSAGES.API_PROTECTED_N_CORS_MESSAGE,
      expect.objectContaining({ origin: 'https://trusted.example' }),
    );
  });
});
