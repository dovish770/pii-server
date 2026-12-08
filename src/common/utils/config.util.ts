import { ConfigService } from "@nestjs/config";
import { ElasticTransport } from "@infrastructure/logger/elasticTransport.class";
import { CONFIG_KEYS, DEFAULT_PORT, KEY_NAMES, MESSAGES } from "@constants/general.constants";
import { Client } from '@elastic/elasticsearch';
import Joi from 'joi';
import { ENCRYPTION_KEY_LENGTH_BYTES } from "@constants/encryption.constants";
import { AppConfig } from "@types&interfaces/config.types";
import { AppLogger } from "@infrastructure/logger/app-logger.class";
import { SWAGGER_DOC, SWAGGER_BEARER_AUTH } from "@constants/swagger";
import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { LOG_SOURCES } from "@constants/logger.constants";
import { StaticTokenAuthGuard } from "@infrastructure/guards/static-token-auth.guard";
import { API_ROUTE_PREFIX } from "@constants/api.constants";
import { CamelCaseKeysInterceptor } from "@infrastructure/interceptors/camel-case-keys.interceptor";
import { LoggingInterceptor } from "@infrastructure/interceptors/logging.interceptor";
import { AllExceptionsFilter } from "@infrastructure/filters/all-exceptions.filter";
import { SnakeCaseKeysPipe } from "@infrastructure/pipes/snake-case-keys.pipe";

export async function setupLoggingInfrastructure(
    configService: ConfigService<AppConfig>,
): Promise<void> {
    const node = configService.getOrThrow<string>(CONFIG_KEYS.ELASTIC_URL);
    const apiKey = configService.getOrThrow<string>(CONFIG_KEYS.ELASTIC_API_KEY);
    const index = configService.getOrThrow<string>(CONFIG_KEYS.REQUESTLY_INDEX);

    const client = new Client({
        node,
        auth: { apiKey },
    });

    try {
        await client.ping();
        const transport = new ElasticTransport(client, index);
        AppLogger.registerElastic(transport);
        AppLogger.info(MESSAGES.LOGGING_INFRASTRUCTURE_INITIALIZED, {
            component: LOG_SOURCES.SYSTEM,
            node,
        });
    } catch (err: unknown) {
        await client.close();
        const detail = err instanceof Error ? err.message : String(err);
        throw new Error(`${MESSAGES.LOGGING_INFRASTRUCTURE_FAILED} (${detail})`);
    }
}

export const envValidationSchema = Joi.object({
    [CONFIG_KEYS.ELASTIC_URL]: Joi.string().uri().required(),

    [CONFIG_KEYS.ELASTIC_API_KEY]: Joi.string().required(),

    [CONFIG_KEYS.REQUESTLY_INDEX]: Joi.string().required(),

    [CONFIG_KEYS.ENCRYPTION_KEY]: Joi.string()
        .length(ENCRYPTION_KEY_LENGTH_BYTES * 2)
        .hex()
        .required(),

    [CONFIG_KEYS.HASH_KEY]: Joi.string().required(),

    [CONFIG_KEYS.PORT]: Joi.number().default(DEFAULT_PORT),

    [CONFIG_KEYS.DATABASE_URL]: Joi.string().required(),

    [CONFIG_KEYS.API_AUTH_TOKEN]: Joi.string().required(),

    [CONFIG_KEYS.ALLOWED_ORIGIN]: Joi.string().required(),

    [CONFIG_KEYS.ALLOWED_IP]: Joi.string().optional().allow(''),

    [CONFIG_KEYS.ENVIRONMENT]: Joi.string().valid(KEY_NAMES.PRODUCTION, KEY_NAMES.DEVELOPMENT).required(),
});


export function setupSwagger(app: INestApplication): void {
    const config = new DocumentBuilder()
        .setTitle(SWAGGER_DOC.TITLE)
        .setDescription(SWAGGER_DOC.DESCRIPTION)
        .setVersion(SWAGGER_DOC.VERSION)
        .addBearerAuth(
            {
                type: SWAGGER_BEARER_AUTH.TYPE,
                scheme: SWAGGER_BEARER_AUTH.SCHEME,
                bearerFormat: SWAGGER_BEARER_AUTH.BEARER_FORMAT,
                in: SWAGGER_BEARER_AUTH.IN,
            },
            SWAGGER_DOC.BEARER_AUTH_NAME,
        )
        .addSecurityRequirements(SWAGGER_DOC.BEARER_AUTH_NAME)
        .build();

    const document = SwaggerModule.createDocument(app, config);
    const path = SWAGGER_DOC.PATH;
    SwaggerModule.setup(path, app, document);
    AppLogger.info(MESSAGES.SWAGGER_SETUP_MESSAGE, {
        component: LOG_SOURCES.SYSTEM,
        path,
    });
};

export function setupGuardsAndSwagger(app: INestApplication): void {
    const configService = app.get(ConfigService<AppConfig>);
    const environment = configService.getOrThrow<string>(CONFIG_KEYS.ENVIRONMENT);
    if (environment === KEY_NAMES.DEVELOPMENT) {
        setupSwagger(app);
    } else {
        app.useGlobalGuards(app.get(StaticTokenAuthGuard));
        const origin = configService.getOrThrow<string>(CONFIG_KEYS.ALLOWED_ORIGIN);
        app.enableCors({
            origin,
            credentials: true,
        });
        AppLogger.info(MESSAGES.API_PROTECTED_N_CORS_MESSAGE, {
            component: LOG_SOURCES.SYSTEM,
            origin,
        });
    };
};


export function setGlobals(app: INestApplication): void {
    app.setGlobalPrefix(API_ROUTE_PREFIX);
    app.useGlobalFilters(app.get(AllExceptionsFilter));
    app.useGlobalPipes(app.get(SnakeCaseKeysPipe));
    app.useGlobalInterceptors(
        app.get(LoggingInterceptor),
        app.get(CamelCaseKeysInterceptor),
    );
}
