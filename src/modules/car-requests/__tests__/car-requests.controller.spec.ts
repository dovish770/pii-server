/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { CarRequestsController } from '../car-requests.controller';
import { CarRequestsService } from '../car-requests.service';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import { CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS } from '@constants/modules/car-request.constants';
import {
  CAR_REQUEST_CONTROLLER_IT_NAMES,
  CAR_REQUEST_DESCRIBE_NAMES,
  CAR_REQUEST_FIELDS,
  TEST_CAR_REQUEST_IDS,
  TEST_CAR_REQUEST_VALUES,
} from '@constants/tests/carRequestTests.constants';

const mockCarRequestsService = {
  createCarRequest: jest.fn(),
  upsertCarRequestsBulk: jest.fn(),
  findAll: jest.fn(),
  findById: jest.fn(),
  getCarRequestsByIds: jest.fn(),
  updateCarRequest: jest.fn(),
  deleteCarRequest: jest.fn(),
};

const row = {
  [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
  [CAR_REQUEST_FIELDS.PLATE_NUMBER]: TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
};

describe(CAR_REQUEST_DESCRIBE_NAMES.CAR_REQUEST_CONTROLLER, () => {
  let controller: CarRequestsController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CarRequestsController],
      providers: [
        { provide: CarRequestsService, useValue: mockCarRequestsService },
      ],
    }).compile();
    controller = module.get<CarRequestsController>(CarRequestsController);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.CREATE_DELEGATES, async () => {
    mockCarRequestsService.createCarRequest.mockResolvedValue(row);

    const result = await controller.createCarRequest(row);

    expect(mockCarRequestsService.createCarRequest).toHaveBeenCalledWith(row);
    expect(result).toEqual(row);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.UPSERT_BULK_DELEGATES, async () => {
    const body = [row];
    const expected = {
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 1,
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 0,
      [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: [],
    };
    mockCarRequestsService.upsertCarRequestsBulk.mockResolvedValue(expected);

    const result = await controller.upsertCarRequestsBulk(body);

    expect(mockCarRequestsService.upsertCarRequestsBulk).toHaveBeenCalledWith(body);
    expect(result).toEqual(expected);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.FIND_ALL_DELEGATES, async () => {
    mockCarRequestsService.findAll.mockResolvedValue([row]);

    const result = await controller.findAllCarRequests();

    expect(mockCarRequestsService.findAll).toHaveBeenCalledWith();
    expect(result).toEqual([row]);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.GET_BY_ID_DELEGATES, async () => {
    mockCarRequestsService.findById.mockResolvedValue(row);

    const result = await controller.findCarRequestById(TEST_CAR_REQUEST_IDS.ID1);

    expect(mockCarRequestsService.findById).toHaveBeenCalledWith(
      TEST_CAR_REQUEST_IDS.ID1,
    );
    expect(result).toEqual(row);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.GET_BY_IDS_USES_PARAM, async () => {
    mockCarRequestsService.getCarRequestsByIds.mockResolvedValue([row]);

    const result = await controller.getCarRequestsByIds(
      TEST_CAR_REQUEST_IDS.ID1,
    );

    expect(mockCarRequestsService.getCarRequestsByIds).toHaveBeenCalledWith(
      TEST_CAR_REQUEST_IDS.ID1,
    );
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([row]);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.GET_BY_IDS_RETURNS_PARTIAL, async () => {
    const serviceResult = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [row],
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
        {
          id: TEST_CAR_REQUEST_IDS.INVALID,
          reason: UNFOUND_REQUEST_REASON.INVALID_ID,
        },
      ],
    };
    mockCarRequestsService.getCarRequestsByIds.mockResolvedValue(serviceResult);

    const result = await controller.getCarRequestsByIds(
      `${TEST_CAR_REQUEST_IDS.ID1},${TEST_CAR_REQUEST_IDS.INVALID}`,
    );

    expect(result).toEqual(serviceResult);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.FOUND);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.UNFOUND);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.UPDATE_DELEGATES, async () => {
    const body = {
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
    };
    const updated = { ...row, ...body };
    mockCarRequestsService.updateCarRequest.mockResolvedValue(updated);

    const result = await controller.updateCarRequest(
      TEST_CAR_REQUEST_IDS.ID1,
      body,
    );

    expect(mockCarRequestsService.updateCarRequest).toHaveBeenCalledWith(
      TEST_CAR_REQUEST_IDS.ID1,
      body,
    );
    expect(result).toEqual(updated);
  });

  it(CAR_REQUEST_CONTROLLER_IT_NAMES.DELETE_DELEGATES, async () => {
    mockCarRequestsService.deleteCarRequest.mockResolvedValue(row);

    const result = await controller.deleteCarRequest(TEST_CAR_REQUEST_IDS.ID1);

    expect(mockCarRequestsService.deleteCarRequest).toHaveBeenCalledWith(
      TEST_CAR_REQUEST_IDS.ID1,
    );
    expect(result).toEqual(row);
  });
});
