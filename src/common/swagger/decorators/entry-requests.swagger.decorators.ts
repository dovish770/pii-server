import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { API_HTTP_STATUS_CODES, API_PARAM_KEYS } from '@constants/api.constants';
import {
  SWAGGER_OPERATIONS,
  SWAGGER_PARAM_DESCRIPTIONS,
  SWAGGER_RESPONSES,
  SWAGGER_TAGS,
} from '@constants/swagger';
import {
  CreateEntryRequestBodyDto,
  CreateEntryRequestResponseDto,
  EntryRequestListItemDto,
  GetManyEntryRequestsByIdsResponseDto,
  UpdateEntryRequestBodyDto,
} from '@swagger/dto';

export function ApiEntryRequestsController(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiTags(SWAGGER_TAGS.ENTRY_REQUESTS));
}

export function ApiCreateEntryRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.CREATE }),
    ApiBody({ type: CreateEntryRequestBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CREATED,
      description: SWAGGER_RESPONSES.CREATED_ENTRY_REQUEST,
      type: CreateEntryRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST_INVALID_ENTRY_REQUEST_ID,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetAllEntryRequests(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.GET_ALL }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_ENTRY_REQUESTS_ALL,
      type: [EntryRequestListItemDto],
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetEntryRequestById(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.GET_BY_ID }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.entryRequestId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_ENTRY_REQUEST_BY_ID,
      type: CreateEntryRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_ENTRY_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetEntryRequestsByIds(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.GET_BY_IDS }),
    ApiParam({
      name: API_PARAM_KEYS.IDS,
      description: SWAGGER_PARAM_DESCRIPTIONS.entryRequestIds,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_ENTRY_REQUESTS,
      isArray: true,
      type: EntryRequestListItemDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_ENTRY_REQUESTS_BY_IDS,
      type: GetManyEntryRequestsByIdsResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_ENTRY_REQUESTS_BATCH,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpdateEntryRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.UPDATE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.entryRequestId,
    }),
    ApiBody({ type: UpdateEntryRequestBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPDATED_ENTRY_REQUEST,
      type: CreateEntryRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_ENTRY_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiDeleteEntryRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.ENTRY_REQUESTS.DELETE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.entryRequestId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.DELETED_ENTRY_REQUEST,
      type: CreateEntryRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_ENTRY_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}
