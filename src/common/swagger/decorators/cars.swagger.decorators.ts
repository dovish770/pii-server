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
  CarResponseDto,
  CreateCarBodyDto,
  CreateCarResponseDto,
  GetManyCarsByIdsResponseDto,
  UpdateCarBodyDto,
  UpsertCarsBulkResponseDto,
} from '@swagger/dto';

export function ApiCarsController(): MethodDecorator & ClassDecorator {
  return applyDecorators(ApiTags(SWAGGER_TAGS.CARS));
}

export function ApiCreateCar(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.CREATE }),
    ApiBody({ type: CreateCarBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CREATED,
      description: SWAGGER_RESPONSES.CREATED_CAR,
      type: CreateCarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CONFLICT,
      description: SWAGGER_RESPONSES.CONFLICT_CAR_VEHICLE_NUMBER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpsertCarsBulk(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.UPSERT_BULK }),
    ApiBody({ type: [CreateCarBodyDto] }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPSERTED_CARS,
      type: UpsertCarsBulkResponseDto,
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

export function ApiGetAllCars(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.GET_ALL }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_CARS,
      type: [CarResponseDto],
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetCarById(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.GET_BY_ID }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_CAR_BY_NUMBER,
      type: CarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetCarByVehicleNumber(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.GET_BY_VEHICLE_NUMBER }),
    ApiParam({
      name: API_PARAM_KEYS.VEHICLE_NUMBER,
      description: SWAGGER_PARAM_DESCRIPTIONS.vehicleNumber,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_CAR_BY_NUMBER,
      type: CarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiUpdateCar(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.UPDATE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carId,
    }),
    ApiBody({ type: UpdateCarBodyDto }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_UPDATED_CAR,
      type: CarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.BAD_REQUEST,
      description: SWAGGER_RESPONSES.BAD_REQUEST,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.CONFLICT,
      description: SWAGGER_RESPONSES.CONFLICT_CAR_VEHICLE_NUMBER,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiDeleteCar(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.DELETE }),
    ApiParam({
      name: API_PARAM_KEYS.ID,
      description: SWAGGER_PARAM_DESCRIPTIONS.carId,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.DELETED_CAR,
      type: CarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CAR,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}

export function ApiGetCarsByIds(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiOperation({ summary: SWAGGER_OPERATIONS.CARS.GET_BY_IDS }),
    ApiParam({
      name: API_PARAM_KEYS.IDS,
      description: SWAGGER_PARAM_DESCRIPTIONS.carIds,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_LIST_CARS_BY_IDS,
      isArray: true,
      type: CarResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.OK,
      description: SWAGGER_RESPONSES.OK_CARS_BY_IDS,
      type: GetManyCarsByIdsResponseDto,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.NOT_FOUND,
      description: SWAGGER_RESPONSES.NOT_FOUND_CARS_BATCH,
    }),
    ApiResponse({
      status: API_HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
      description: SWAGGER_RESPONSES.INTERNAL_SERVER_ERROR,
    }),
  );
}
