import { Injectable } from '@nestjs/common';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import {
  ENTRY_REQUEST_DETAIL_FIELDS,
  ENTRY_REQUEST_ERRORS,
  ENTRY_REQUEST_EVENTS,
  ENTRY_REQUEST_FIELDS,
} from '@constants/modules/entry-request.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import {
  EntryRequestIdParamSchema,
  type CreateEntryRequestDto,
  type CreateEntryRequestResponseDto,
  type EntryRequestArrayResponseDto,
  type GetEntryRequestsByIdsResponseDto,
  type GetManyEntryRequestsByIdsResponseDto,
  type UnfoundEntryRequestEntryDto,
  type UpdateEntryRequestInputDto,
} from './dto/entry-request.schema';
import { EntryRequestsRepository } from './repository/entry-requests.repository';

/** id_number and confirmation_owner_phone are NOT NULL; the rest are nullable text. */
type EntryRequestDetailValues = Record<string, string | null>;

@Injectable()
export class EntryRequestsService {
  constructor(
    private readonly entryRequestsRepository: EntryRequestsRepository,
  ) { }

  async createEntryRequest(
    input: CreateEntryRequestDto,
  ): Promise<CreateEntryRequestResponseDto> {
    const created = await this.entryRequestsRepository.create({
      ...this.pickDefinedDetailFields(input),
      [ENTRY_REQUEST_FIELDS.ID]: input.id,
      [ENTRY_REQUEST_FIELDS.ID_NUMBER]: input.id_number,
      [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
        input.confirmation_owner_phone,
    });
    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUEST_CREATED, {
      entryRequestId: created.id,
    });
    return created;
  }

  async findAll(): Promise<EntryRequestArrayResponseDto> {
    const entryRequests = await this.entryRequestsRepository.findMany();
    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUEST_LIST_FETCHED, {
      count: entryRequests.length,
    });
    return entryRequests;
  }

  async findById(id: string): Promise<CreateEntryRequestResponseDto> {
    const entryRequest = await this.entryRequestsRepository.findById(id);
    if (entryRequest == null) {
      throw new BusinessException(ENTRY_REQUEST_ERRORS.ENTRY_REQUEST_NOT_FOUND);
    }
    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUEST_GET_BY_ID, {
      entryRequestId: id,
    });
    return entryRequest;
  }

  async getEntryRequestsByIds(
    idsParam: string,
  ): Promise<GetEntryRequestsByIdsResponseDto> {
    const tokens = this.parseIdsParam(idsParam);
    if (tokens.length === 0) {
      return [];
    }

    const unfound: UnfoundEntryRequestEntryDto[] = [];
    const validInOrder: string[] = [];

    for (const id of tokens) {
      if (!EntryRequestIdParamSchema.safeParse(id).success) {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.INVALID_ID });
      } else {
        validInOrder.push(id);
      }
    }

    const uniqueValidIds = [...new Set(validInOrder)];
    const rows =
      uniqueValidIds.length === 0
        ? []
        : await this.entryRequestsRepository.findByIds(uniqueValidIds);
    const byId = new Map(rows.map((row) => [row.id, row] as const));

    const found: CreateEntryRequestResponseDto[] = [];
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
        ...ENTRY_REQUEST_ERRORS.BATCH_NO_ENTRY_REQUESTS_RESOLVED,
        details: {
          [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
        },
      });
    }

    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUESTS_FETCHED_BY_IDS, {
      count: found.length,
      entryRequestIds: found.map((row) => row.id),
    });

    if (unfound.length === 0) {
      return found;
    }

    const partial: GetManyEntryRequestsByIdsResponseDto = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: found,
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
    };
    return partial;
  }

  async updateEntryRequest(
    id: string,
    input: UpdateEntryRequestInputDto,
  ): Promise<CreateEntryRequestResponseDto> {
    const existing = await this.entryRequestsRepository.findById(id);
    if (existing == null) {
      throw new BusinessException(ENTRY_REQUEST_ERRORS.ENTRY_REQUEST_NOT_FOUND);
    }
    const updated = await this.entryRequestsRepository.update(
      { id },
      this.pickDefinedDetailFields(input),
    );
    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUEST_UPDATED, {
      entryRequestId: id,
    });
    return updated;
  }

  async deleteEntryRequest(id: string): Promise<CreateEntryRequestResponseDto> {
    const existing = await this.entryRequestsRepository.findById(id);
    if (existing == null) {
      throw new BusinessException(ENTRY_REQUEST_ERRORS.ENTRY_REQUEST_NOT_FOUND);
    }
    const removed = await this.entryRequestsRepository.delete({ id });
    AppLogger.event(ENTRY_REQUEST_EVENTS.ENTRY_REQUEST_DELETED, {
      entryRequestId: id,
    });
    return removed;
  }

  /** Keeps null (an explicit clear) and drops undefined (field not sent). */
  private pickDefinedDetailFields(
    input: Readonly<Record<string, unknown>>,
  ): EntryRequestDetailValues {
    const detail: EntryRequestDetailValues = {};
    for (const field of ENTRY_REQUEST_DETAIL_FIELDS) {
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
