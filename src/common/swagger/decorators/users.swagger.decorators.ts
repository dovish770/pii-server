import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { API_HTTP_STATUS_CODES, API_PARAM_KEYS } from '@constants/api.constants';
import { TYPE_OF_VALUE_NAMES } from '@constants/general.constants';
import {
  SWAGGER_OPERATIONS,
  SWAGGER_PARAM_DESCRIPTIONS,
  SWAGGER_RESPONSES,
  SWAGGER_TAGS,
} from '@constants/swagger';
import {
  CreateUserBodyDto,
  CreateUserResponseDto,
  NameByIdResponseDto,
  UpdateUserBodyDto,
  UserByPhoneResponseDto,
  UserIdResponseDto,
  UpsertUsersBulkResponseDto,
  GetManyUsersByIdsResponseDto,
} from '@swagger/dto';
import { UserGetByIdResponseDto } from '@swagger/dto/user.swagger.dto';

export function ApiUsersController(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiTags(SWAGGER_TAGS.USERS));
}

export function ApiCreateUser(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.CREATE }),
    ApiBody({ type: CreateUserBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CREATED,
      description: SWAGGER_RESPONSES.CREATED_USER,
      type: CreateUserResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetAllUsers(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_ALL }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_USERS,
      type: [CreateUserResponseDto],
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpsertUsersBulk(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.UPSERT_BULK }),
    ApiBody({ type: [CreateUserBodyDto] }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPSERTED_USERS,
      type: UpsertUsersBulkResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetUsersByIds(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_BY_IDS }),
    ApiParam({
      name: API_PARAM_KEYS.IDS,
      description: SWAGGER_PARAM_DESCRIPTIONS.userIds,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_USERS_BY_IDS,
      isArray: true,
      type: UserGetByIdResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USERS_BY_IDS,
      type: GetManyUsersByIdsResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USERS_BATCH,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetUserById(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_BY_ID }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.id,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USER_BY_ID,
      type: UserGetByIdResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetNameById(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_NAME_BY_ID }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.id,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USER_NAME_BY_ID,
      type: NameByIdResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetUserIdByUsername(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_ID_BY_USERNAME }),
    ApiParam({
      name: API_PARAM_KEYS.USER_NAME,
      description: SWAGGER_PARAM_DESCRIPTIONS.userName,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USER_ID,
      type: UserIdResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiFindUserByPhone(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.FIND_BY_PHONE }),
    ApiParam({
      name: API_PARAM_KEYS.PHONE_NUMBER,
      description: SWAGGER_PARAM_DESCRIPTIONS.phoneNumber,
    }),
    ApiExtraModels(UserByPhoneResponseDto),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USER_BY_PHONE,
      schema: {
        oneOf: [
          { $ref: getSchemaPath(UserByPhoneResponseDto) },
          { type: TYPE_OF_VALUE_NAMES.BOOLEAN_NAME, enum: [false] },
        ],
      },
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpdateUser(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.UPDATE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.id,
    }),
    ApiBody({ type: UpdateUserBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPDATED_USER,
      type: CreateUserResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiDeleteUser(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.DELETE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.id,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.DELETED_USER,
      type: CreateUserResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_USER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetUserIdsByKey(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.USERS.GET_IDS_BY_KEY }),
    ApiParam({
      name: API_PARAM_KEYS.VALUE,
      description: SWAGGER_PARAM_DESCRIPTIONS.userSearchKey,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_USER_IDS_BY_KEY,
      isArray: true,
      type: String,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}
