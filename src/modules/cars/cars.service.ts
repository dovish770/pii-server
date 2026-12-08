import { Injectable } from '@nestjs/common';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { API_ERROR_CODES } from '@constants/api.constants';
import {
  CAR_FIELDS,
  CAR_EVENTS,
  CAR_ERRORS,
  CAR_UPSERT_BULK_RESPONSE_KEYS,
} from '@constants/modules/car.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import type { BusinessErrorResponse } from '@types&interfaces/errors.types';
import type {
  CreateCarInputDto,
  CreateCarResponseDto,
  CarBaseDto,
  CarsArrayResponseDto,
  CarByNumberResponseDto,
  UpdateCarInputDto,
  UpsertCarsBulkInputDto,
  UpsertCarsBulkResponseDto,
  UpsertCarFailureDto,
  GetCarsByIdsResponseDto,
  GetManyCarsByIdsResponseDto,
  UnfoundCarEntryDto,
} from 'src/modules/cars/dto/car.schema';
import { CarIdParamSchema } from 'src/modules/cars/dto/car.schema';
import { CarsRepository } from './repository/cars.repository';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { extractErrorMessage } from '@utils/errors.util';

@Injectable()
export class CarsService {
  constructor(private readonly carsRepository: CarsRepository) {}

  async createCar(input: CreateCarInputDto): Promise<CreateCarResponseDto> {
    try {
      const car = await this.carsRepository.create({
        ...input,
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
      });
      AppLogger.event(CAR_EVENTS.CAR_CREATED, { carId: car.id });
      return this.toCarBaseResponse(car);
    } catch (error) {
      this.rethrowAsVehicleNumberConflict(error);
    }
  }

  async getAllCars(): Promise<CarsArrayResponseDto> {
    const cars = await this.carsRepository.findMany();
    AppLogger.event(CAR_EVENTS.CAR_LIST_FETCHED, { count: cars.length });
    return cars.map((car) => this.toCarBaseResponse(car));
  }

  /**
   * Upserts each item by id (update if found, else create). Sequential and non-transactional:
   * one bad item must not block the rest of the batch, so a per-item failure is caught and
   * reported in `failedCars[]` rather than aborting the whole call. Successful items are not
   * echoed back individually — only their count.
   */
  async upsertCarsBulk(input: UpsertCarsBulkInputDto): Promise<UpsertCarsBulkResponseDto> {
    let succeeded = 0;
    const failedCars: UpsertCarFailureDto[] = [];
    for (const item of input) {
      try {
        await this.upsertCar(item);
        succeeded += 1;
      } catch (error: unknown) {
        failedCars.push({ id: item[CAR_FIELDS.ID], error: extractErrorMessage(error) });
      }
    }
    AppLogger.event(CAR_EVENTS.CARS_UPSERTED, {
      succeeded,
      failed: failedCars.length,
    });
    return {
      [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: succeeded,
      [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: failedCars.length,
      [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: failedCars,
    };
  }

  async getCarById(id: string): Promise<CarByNumberResponseDto> {
    const car = await this.carsRepository.findById(id);
    if (!car) {
      throw new BusinessException(CAR_ERRORS.CAR_NOT_FOUND);
    }
    AppLogger.event(CAR_EVENTS.CAR_GET_BY_ID, { carId: car.id });
    return this.toCarBaseResponse(car);
  }

  async getCarsByIds(idsParam: string): Promise<GetCarsByIdsResponseDto> {
    const tokens = this.parseIdsParam(idsParam);
    if (tokens.length === 0) {
      return [];
    }

    const unfound: UnfoundCarEntryDto[] = [];
    const validInOrder: string[] = [];

    for (const id of tokens) {
      if (!CarIdParamSchema.safeParse(id).success) {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.INVALID_ID });
      } else {
        validInOrder.push(id);
      }
    }

    const uniqueValidIds = [...new Set(validInOrder)];
    const cars =
      uniqueValidIds.length === 0
        ? []
        : await this.carsRepository.findByIds(uniqueValidIds);
    const byId = new Map(cars.map((car) => [car.id, car] as const));

    const found: CarBaseDto[] = [];
    for (const id of validInOrder) {
      const car = byId.get(id);
      if (car) {
        found.push(this.toCarBaseResponse(car));
      } else {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.NOT_FOUND });
      }
    }

    if (found.length === 0) {
      throw new BusinessException({
        ...CAR_ERRORS.BATCH_NO_CARS_RESOLVED,
        details: {
          [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
        },
      });
    }

    AppLogger.event(CAR_EVENTS.CARS_FETCHED_BY_IDS, {
      count: found.length,
      carIds: found.map((car) => car.id),
    });

    if (unfound.length === 0) {
      return found;
    }

    const partial: GetManyCarsByIdsResponseDto = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: found,
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
    };
    return partial;
  }

  async updateCar(id: string, input: UpdateCarInputDto): Promise<CreateCarResponseDto> {
    const existing = await this.carsRepository.findById(id);
    if (!existing) {
      throw new BusinessException(CAR_ERRORS.CAR_NOT_FOUND);
    }
    try {
      const data: {
        vehicle_number?: string;
      } = {};
      if (input[CAR_FIELDS.VEHICLE_NUMBER] !== undefined) {
        data[CAR_FIELDS.VEHICLE_NUMBER] = input[CAR_FIELDS.VEHICLE_NUMBER];
      }
      const updated = await this.carsRepository.update({ id }, data);
      AppLogger.event(CAR_EVENTS.CAR_UPDATED, { carId: id });
      return this.toCarBaseResponse(updated);
    } catch (error) {
      this.rethrowAsVehicleNumberConflict(error);
    }
  }

  async deleteCar(id: string): Promise<CreateCarResponseDto> {
    const existing = await this.carsRepository.findById(id);
    if (!existing) {
      throw new BusinessException(CAR_ERRORS.CAR_NOT_FOUND);
    }
    const removed = await this.carsRepository.delete({ id });
    AppLogger.event(CAR_EVENTS.CAR_DELETED, { carId: id });
    return this.toCarBaseResponse(removed);
  }

  async getCarByVehicleNumber(vehicleNumber: string): Promise<CarByNumberResponseDto> {
    const car = await this.carsRepository.findByVehicleNumber(vehicleNumber);
    if (!car) {
      throw new BusinessException(CAR_ERRORS.CAR_NOT_FOUND);
    }
    AppLogger.event(CAR_EVENTS.CAR_BY_NUMBER_FETCHED, { carId: car.id });
    return this.toCarBaseResponse(car);
  }

  /**
   * Single-item upsert used by the bulk endpoint: update by id when the car exists,
   * otherwise create it. A duplicate vehicle number (the record already belongs to a
   * different id) surfaces as VEHICLE_NUMBER_ALREADY_EXISTS, same as create/update.
   */
  private async upsertCar(item: CreateCarInputDto): Promise<void> {
    try {
      const existing = await this.carsRepository.findById(item[CAR_FIELDS.ID]);
      if (existing) {
        await this.carsRepository.update(
          { id: item[CAR_FIELDS.ID] },
          {
            [CAR_FIELDS.VEHICLE_NUMBER]: item[CAR_FIELDS.VEHICLE_NUMBER],
          },
        );
        return;
      }
      await this.carsRepository.create({
        ...item,
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
      });
    } catch (error) {
      this.rethrowAsVehicleNumberConflict(error);
    }
  }

  private parseIdsParam(idsParam: string): string[] {
    return idsParam
      .split(REQUEST_IDS_SEPARATOR)
      .map((id) => id.trim())
      .filter((id) => id.length);
  }

  private toCarBaseResponse(car: {
    id: string;
    vehicle_number: string;
  }): { id: string; vehicle_number: string } {
    return {
      id: car.id,
      vehicle_number: car.vehicle_number,
    };
  }

  /**
   * Re-throws a Prisma unique violation on vehicle_number as the business-level
   * VEHICLE_NUMBER_ALREADY_EXISTS conflict; anything else is re-thrown untouched.
   */
  private rethrowAsVehicleNumberConflict(error: unknown): never {
    if (this.isPrismaUniqueVehicleNumberError(error)) {
      throw new BusinessException(CAR_ERRORS.VEHICLE_NUMBER_ALREADY_EXISTS);
    }
    throw error;
  }

  private isPrismaUniqueVehicleNumberError(error: unknown): boolean {
    if (!(error instanceof BusinessException)) {
      return false;
    }
    const body = error.getResponse() as BusinessErrorResponse;
    if (body.error.code !== (API_ERROR_CODES.PRISMA_ERROR as string)) {
      return false;
    }
    const target = body.error.details?.['target'];
    if (!Array.isArray(target)) {
      return false;
    }
    return (target as string[]).includes(CAR_FIELDS.VEHICLE_NUMBER_HASH);
  }
}
