/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { EntryRequestsController } from '../entry-requests.controller';
import { EntryRequestsService } from '../entry-requests.service';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import {
  ENTRY_REQUEST_CONTROLLER_IT_NAMES,
  ENTRY_REQUEST_DESCRIBE_NAMES,
  ENTRY_REQUEST_FIELDS,
  TEST_ENTRY_REQUEST_IDS,
  TEST_ENTRY_REQUEST_VALUES,
} from '@constants/tests/entryRequestTests.constants';

const mockEntryRequestsService = {
  createEntryRequest: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  getEntryRequestsByIds: jest.fn(),
  updateEntryRequest: jest.fn(),
  deleteEntryRequest: jest.fn(),
};

const row = {
  [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1,
  [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER,
  [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
    TEST_ENTRY_REQUEST_VALUES.CONFIRMATION_OWNER_PHONE,
};

describe(ENTRY_REQUEST_DESCRIBE_NAMES.ENTRY_REQUEST_CONTROLLER, () => {
  let controller: EntryRequestsController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EntryRequestsController],
      providers: [
        { provide: EntryRequestsService, useValue: mockEntryRequestsService },
      ],
    }).compile();
    controller = module.get<EntryRequestsController>(EntryRequestsController);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.CREATE_DELEGATES, async () => {
    mockEntryRequestsService.createEntryRequest.mockResolvedValue(row);

    const result = await controller.createEntryRequest(row);

    expect(mockEntryRequestsService.createEntryRequest).toHaveBeenCalledWith(row);
    expect(result).toEqual(row);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.FIND_ALL_DELEGATES, async () => {
    mockEntryRequestsService.findAll.mockResolvedValue([row]);

    const result = await controller.findAllEntryRequests();

    expect(mockEntryRequestsService.findAll).toHaveBeenCalledWith();
    expect(result).toEqual([row]);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.GET_BY_ID_DELEGATES, async () => {
    mockEntryRequestsService.findById.mockResolvedValue(row);

    const result = await controller.findEntryRequestById(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );

    expect(mockEntryRequestsService.findById).toHaveBeenCalledWith(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );
    expect(result).toEqual(row);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.GET_BY_IDS_USES_PARAM, async () => {
    mockEntryRequestsService.getEntryRequestsByIds.mockResolvedValue([row]);

    const result = await controller.getEntryRequestsByIds(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );

    expect(mockEntryRequestsService.getEntryRequestsByIds).toHaveBeenCalledWith(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([row]);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.GET_BY_IDS_RETURNS_PARTIAL, async () => {
    const serviceResult = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [row],
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
        {
          id: TEST_ENTRY_REQUEST_IDS.INVALID,
          reason: UNFOUND_REQUEST_REASON.INVALID_ID,
        },
      ],
    };
    mockEntryRequestsService.getEntryRequestsByIds.mockResolvedValue(
      serviceResult,
    );

    const result = await controller.getEntryRequestsByIds(
      `${TEST_ENTRY_REQUEST_IDS.ID1},${TEST_ENTRY_REQUEST_IDS.INVALID}`,
    );

    expect(result).toEqual(serviceResult);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.FOUND);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.UNFOUND);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.UPDATE_DELEGATES, async () => {
    const body = {
      [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK_2,
    };
    const updated = { ...row, ...body };
    mockEntryRequestsService.updateEntryRequest.mockResolvedValue(updated);

    const result = await controller.updateEntryRequest(
      TEST_ENTRY_REQUEST_IDS.ID1,
      body,
    );

    expect(mockEntryRequestsService.updateEntryRequest).toHaveBeenCalledWith(
      TEST_ENTRY_REQUEST_IDS.ID1,
      body,
    );
    expect(result).toEqual(updated);
  });

  it(ENTRY_REQUEST_CONTROLLER_IT_NAMES.DELETE_DELEGATES, async () => {
    mockEntryRequestsService.deleteEntryRequest.mockResolvedValue(row);

    const result = await controller.deleteEntryRequest(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );

    expect(mockEntryRequestsService.deleteEntryRequest).toHaveBeenCalledWith(
      TEST_ENTRY_REQUEST_IDS.ID1,
    );
    expect(result).toEqual(row);
  });
});
