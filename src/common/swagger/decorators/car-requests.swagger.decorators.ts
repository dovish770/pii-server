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
  CarRequestListItemDto,
  CreateCarRequestBodyDto,
  CreateCarRequestResponseDto,
  GetManyCarRequestsByIdsResponseDto,
  UpdateCarRequestBodyDto,
  UpsertCarRequestsBulkResponseDto,
} from '@swagger/dto';

export function ApiCarRequestsController(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiTags(SWAGGER_TAGS.CAR_REQUESTS));
}

export function ApiCreateCarRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.CREATE }),
    ApiBody({ type: CreateCarRequestBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CREATED,
      description: SWAGGER_RESPONSES.CREATED_CAR_REQUEST,
      type: CreateCarRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST_INVALID_CAR_REQUEST_ID,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpsertCarRequestsBulk(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.UPSERT_BULK }),
    ApiBody({ type: [CreateCarRequestBodyDto] }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPSERTED_CAR_REQUESTS,
      type: UpsertCarRequestsBulkResponseDto,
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

export function ApiGetAllCarRequests(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.GET_ALL }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_CAR_REQUESTS_ALL,
      type: [CarRequestListItemDto],
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetCarRequestById(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.GET_BY_ID }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carRequestId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_CAR_REQUEST_BY_ID,
      type: CreateCarRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetCarRequestsByIds(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.GET_BY_IDS }),
    ApiParam({
      name: API_PARAM_KEYS.IDS,
      description: SWAGGER_PARAM_DESCRIPTIONS.carRequestIds,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_CAR_REQUESTS,
      isArray: true,
      type: CarRequestListItemDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_CAR_REQUESTS_BY_IDS,
      type: GetManyCarRequestsByIdsResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR_REQUESTS_BATCH,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpdateCarRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.UPDATE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carRequestId,
    }),
    ApiBody({ type: UpdateCarRequestBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPDATED_CAR_REQUEST,
      type: CreateCarRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiDeleteCarRequest(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CAR_REQUESTS.DELETE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carRequestId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.DELETED_CAR_REQUEST,
      type: CreateCarRequestResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}
