import { Injectable } from '@nestjs/common';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import {
  CAR_REQUEST_DETAIL_FIELDS,
  CAR_REQUEST_ERRORS,
  CAR_REQUEST_EVENTS,
  CAR_REQUEST_FIELDS,
  CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS,
} from '@constants/modules/car-request.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import {
  CarRequestIdParamSchema,
  type CarRequestArrayResponseDto,
  type CreateCarRequestDto,
  type CreateCarRequestResponseDto,
  type GetCarRequestsByIdsResponseDto,
  type GetManyCarRequestsByIdsResponseDto,
  type UnfoundCarRequestEntryDto,
  type UpdateCarRequestInputDto,
  type UpsertCarRequestFailureDto,
  type UpsertCarRequestsBulkInputDto,
  type UpsertCarRequestsBulkResponseDto,
} from './dto/car-request.schema';
import { CarRequestsRepository } from './repository/car-requests.repository';
import { extractErrorMessage } from '@utils/errors.util';

/** Every cars_requests detail column is nullable text. */
type CarRequestDetailValues = Record<string, string | null>;

@Injectable()
export class CarRequestsService {
  constructor(private readonly carRequestsRepository: CarRequestsRepository) { }

  async createCarRequest(
    input: CreateCarRequestDto,
  ): Promise<CreateCarRequestResponseDto> {
    const created = await this.carRequestsRepository.create({
      [CAR_REQUEST_FIELDS.ID]: input.id,
      ...this.pickDefinedDetailFields(input),
    });
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUEST_CREATED, {
      carRequestId: created.id,
    });
    return created;
  }

  /**
   * Upserts each item by id (update if found, else create). Sequential and non-transactional:
   * one bad item must not block the rest of the batch, so a per-item failure is caught and
   * reported in `failedCarRequests[]` rather than aborting the whole call. Successful items
   * are not echoed back individually — only their count.
   */
  async upsertCarRequestsBulk(
    input: UpsertCarRequestsBulkInputDto,
  ): Promise<UpsertCarRequestsBulkResponseDto> {
    let succeeded = 0;
    const failedCarRequests: UpsertCarRequestFailureDto[] = [];
    for (const item of input) {
      try {
        await this.upsertCarRequest(item);
        succeeded += 1;
      } catch (error: unknown) {
        failedCarRequests.push({
          id: item[CAR_REQUEST_FIELDS.ID],
          error: extractErrorMessage(error),
        });
      }
    }
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUESTS_UPSERTED, {
      succeeded,
      failed: failedCarRequests.length,
    });
    return {
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: succeeded,
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: failedCarRequests.length,
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: failedCarRequests,
    };
  }

  async findAll(): Promise<CarRequestArrayResponseDto> {
    const carRequests = await this.carRequestsRepository.findMany();
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUEST_LIST_FETCHED, {
      count: carRequests.length,
    });
    return carRequests;
  }

  async findById(id: string): Promise<CreateCarRequestResponseDto> {
    const carRequest = await this.carRequestsRepository.findById(id);
    if (carRequest == null) {
      throw new BusinessException(CAR_REQUEST_ERRORS.CAR_REQUEST_NOT_FOUND);
    }
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUEST_GET_BY_ID, {
      carRequestId: id,
    });
    return carRequest;
  }

  async getCarRequestsByIds(
    idsParam: string,
  ): Promise<GetCarRequestsByIdsResponseDto> {
    const tokens = this.parseIdsParam(idsParam);
    if (tokens.length === 0) {
      return [];
    }

    const unfound: UnfoundCarRequestEntryDto[] = [];
    const validInOrder: string[] = [];

    for (const id of tokens) {
      if (!CarRequestIdParamSchema.safeParse(id).success) {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.INVALID_ID });
      } else {
        validInOrder.push(id);
      }
    }

    const uniqueValidIds = [...new Set(validInOrder)];
    const rows =
      uniqueValidIds.length === 0
        ? []
        : await this.carRequestsRepository.findByIds(uniqueValidIds);
    const byId = new Map(rows.map((row) => [row.id, row] as const));

    const found: CreateCarRequestResponseDto[] = [];
    for (const id of validInOrder) {
      const row = byId.get(id);
      if (row) {
        found.push(row);
      } else {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.NOT_FOUND });
      }
    }

    if (found.length === 0) {
      throw new BusinessException({
        ...CAR_REQUEST_ERRORS.BATCH_NO_CAR_REQUESTS_RESOLVED,
        details: {
          [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
        },
      });
    }

    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUESTS_FETCHED_BY_IDS, {
      count: found.length,
      carRequestIds: found.map((row) => row.id),
    });

    if (unfound.length === 0) {
      return found;
    }

    const partial: GetManyCarRequestsByIdsResponseDto = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: found,
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
    };
    return partial;
  }

  async updateCarRequest(
    id: string,
    input: UpdateCarRequestInputDto,
  ): Promise<CreateCarRequestResponseDto> {
    const existing = await this.carRequestsRepository.findById(id);
    if (existing == null) {
      throw new BusinessException(CAR_REQUEST_ERRORS.CAR_REQUEST_NOT_FOUND);
    }
    const updated = await this.carRequestsRepository.update(
      { id },
      this.pickDefinedDetailFields(input),
    );
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUEST_UPDATED, {
      carRequestId: id,
    });
    return updated;
  }

  async deleteCarRequest(id: string): Promise<CreateCarRequestResponseDto> {
    const existing = await this.carRequestsRepository.findById(id);
    if (existing == null) {
      throw new BusinessException(CAR_REQUEST_ERRORS.CAR_REQUEST_NOT_FOUND);
    }
    const removed = await this.carRequestsRepository.delete({ id });
    AppLogger.event(CAR_REQUEST_EVENTS.CAR_REQUEST_DELETED, {
      carRequestId: id,
    });
    return removed;
  }

  /**
   * Single-item upsert used by the bulk endpoint. Same field rules as create/PATCH:
   * on update only the fields sent are written (null clears a column, an absent
   * field keeps its stored value).
   */
  private async upsertCarRequest(item: CreateCarRequestDto): Promise<void> {
    const id = item[CAR_REQUEST_FIELDS.ID];
    const detail = this.pickDefinedDetailFields(item);
    const existing = await this.carRequestsRepository.findById(id);
    if (existing) {
      await this.carRequestsRepository.update({ id }, detail);
      return;
    }
    await this.carRequestsRepository.create({
      [CAR_REQUEST_FIELDS.ID]: id,
      ...detail,
    });
  }

  /** Keeps null (an explicit clear) and drops undefined (field not sent). */
  private pickDefinedDetailFields(
    input: Readonly<Record<string, unknown>>,
  ): CarRequestDetailValues {
    const detail: CarRequestDetailValues = {};
    for (const field of CAR_REQUEST_DETAIL_FIELDS) {
      const value = input[field];
      if (value !== undefined) {
        detail[field] = value as string | null;
      }
    }
    return detail;
  }

  private parseIdsParam(idsParam: string): string[] {
    return idsParam
      .split(REQUEST_IDS_SEPARATOR)
      .map((id) => id.trim())
      .filter((id) => id.length);
  }
}
