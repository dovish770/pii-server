/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { SYSTEM_ERRORS } from '@constants/api.constants';
import {
  CAR_REQUEST_ERRORS,
  CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS,
} from '@constants/modules/car-request.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import { CarRequestsRepository } from '../repository/car-requests.repository';
import { CarRequestsService } from '../car-requests.service';
import {
  CAR_REQUEST_DESCRIBE_NAMES,
  CAR_REQUEST_FIELDS,
  CAR_REQUEST_SERVICE_IT_NAMES,
  TEST_CAR_REQUEST_ERROR_MESSAGES,
  TEST_CAR_REQUEST_IDS,
  TEST_CAR_REQUEST_VALUES,
} from '@constants/tests/carRequestTests.constants';

const mockCarRequestsRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByIds: jest.fn(),
  findMany: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

/** A stored row: every column present, unset ones as null. */
function makeRow(id: string, overrides: Record<string, string | null> = {}) {
  return {
    [CAR_REQUEST_FIELDS.ID]: id,
    [CAR_REQUEST_FIELDS.PLATE_NUMBER]: TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
    [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
    [CAR_REQUEST_FIELDS.OPERATOR_PHONE]: null,
    [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: null,
    [CAR_REQUEST_FIELDS.AUTHORIZER_PHONE]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_NAME]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_PHONE]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_PLATE_NUMBER]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_POLICY_NUMBER]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_NATIONAL_ID]: null,
    [CAR_REQUEST_FIELDS.COUNTERPARTY_LICENSE_NUMBER]: null,
    ...overrides,
  };
}

/** Asserts the call rejects with CAR_REQUEST_NOT_FOUND, not merely any BusinessException. */
async function expectNotFound(run: () => Promise<unknown>): Promise<void> {
  await expect(run()).rejects.toBeInstanceOf(BusinessException);
  await run().catch((err: unknown) => {
    const body = (err as BusinessException).getResponse() as {
      error: { code: string };
    };
    expect(body.error.code).toBe(CAR_REQUEST_ERRORS.CAR_REQUEST_NOT_FOUND.code);
  });
}

describe(CAR_REQUEST_DESCRIBE_NAMES.CAR_REQUEST_SERVICE, () => {
  let service: CarRequestsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CarRequestsService,
        {
          provide: CarRequestsRepository,
          useValue: mockCarRequestsRepository,
        },
      ],
    }).compile();
    service = module.get<CarRequestsService>(CarRequestsService);
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.CREATE_CAR_REQUEST, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.CREATES_WITH_ALL_FIELDS, async () => {
      const input = {
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
        [CAR_REQUEST_FIELDS.PLATE_NUMBER]:
          TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
        [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
        [CAR_REQUEST_FIELDS.OPERATOR_PHONE]: TEST_CAR_REQUEST_VALUES.OPERATOR_PHONE,
      };
      const stored = makeRow(TEST_CAR_REQUEST_IDS.ID1, {
        [CAR_REQUEST_FIELDS.OPERATOR_PHONE]:
          TEST_CAR_REQUEST_VALUES.OPERATOR_PHONE,
      });
      mockCarRequestsRepository.create.mockResolvedValue(stored);

      const result = await service.createCarRequest(input);

      expect(mockCarRequestsRepository.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(stored);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.CREATES_WITH_ID_ONLY, async () => {
      const input = { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1 };
      mockCarRequestsRepository.create.mockResolvedValue(input);

      await service.createCarRequest(input);

      expect(mockCarRequestsRepository.create).toHaveBeenCalledWith(input);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.OMITS_UNSENT_FIELDS, async () => {
      const input = {
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
        [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
        [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: null,
      };
      mockCarRequestsRepository.create.mockResolvedValue(makeRow(TEST_CAR_REQUEST_IDS.ID1));

      await service.createCarRequest(input);
      expect(mockCarRequestsRepository.create).toHaveBeenCalledWith(input);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.THROWS_WHEN_REPOSITORY_THROWS, async () => {
      mockCarRequestsRepository.create.mockRejectedValue(
        new BusinessException(SYSTEM_ERRORS.BAD_REQUEST),
      );

      await expect(
        service.createCarRequest({
          [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
        }),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.UPSERT_CAR_REQUESTS_BULK, () => {
    const newItem = {
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
      [CAR_REQUEST_FIELDS.PLATE_NUMBER]: TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
    };
    const existingItem = {
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID2,
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
    };

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPSERT_BULK_CREATES_AND_UPDATES, async () => {
      mockCarRequestsRepository.findById
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(makeRow(TEST_CAR_REQUEST_IDS.ID2));
      mockCarRequestsRepository.create.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
      );
      mockCarRequestsRepository.update.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID2),
      );

      const result = await service.upsertCarRequestsBulk([newItem, existingItem]);

      expect(mockCarRequestsRepository.create).toHaveBeenCalledTimes(1);
      expect(mockCarRequestsRepository.create).toHaveBeenCalledWith(newItem);
      expect(mockCarRequestsRepository.update).toHaveBeenCalledTimes(1);
      expect(mockCarRequestsRepository.update).toHaveBeenCalledWith(
        { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID2 },
        {
          [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
        },
      );
      expect(result).toEqual({
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 2,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 0,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: [],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPSERT_BULK_UPDATE_WRITES_ONLY_SENT_FIELDS, async () => {
      mockCarRequestsRepository.findById.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
      );
      mockCarRequestsRepository.update.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
      );

      await service.upsertCarRequestsBulk([
        {
          [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
          [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: TEST_CAR_REQUEST_VALUES.AUTHORIZER_NAME,
          [CAR_REQUEST_FIELDS.OPERATOR_NAME]: null,
        },
      ]);

      expect(mockCarRequestsRepository.update).toHaveBeenCalledWith(
        { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1 },
        {
          [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: TEST_CAR_REQUEST_VALUES.AUTHORIZER_NAME,
          [CAR_REQUEST_FIELDS.OPERATOR_NAME]: null,
        },
      );
      expect(mockCarRequestsRepository.create).not.toHaveBeenCalled();
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE, async () => {
      const secondNewItem = {
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID2,
      };
      const thirdNewItem = {
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE,
      };
      mockCarRequestsRepository.findById.mockResolvedValue(null);
      mockCarRequestsRepository.create
        .mockResolvedValueOnce(makeRow(TEST_CAR_REQUEST_IDS.ID1))
        .mockRejectedValueOnce(
          new Error(TEST_CAR_REQUEST_ERROR_MESSAGES.UNIQUE_CONSTRAINT),
        )
        .mockResolvedValueOnce(makeRow(TEST_CAR_REQUEST_IDS.ONE));

      const result = await service.upsertCarRequestsBulk([
        newItem,
        secondNewItem,
        thirdNewItem,
      ]);

      expect(mockCarRequestsRepository.create).toHaveBeenCalledTimes(3);
      expect(result).toEqual({
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 2,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 1,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: [
          {
            [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID2,
            error: TEST_CAR_REQUEST_ERROR_MESSAGES.UNIQUE_CONSTRAINT,
          },
        ],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPSERT_BULK_REPORTS_BUSINESS_ERROR_MESSAGE, async () => {
      mockCarRequestsRepository.findById.mockResolvedValue(null);
      mockCarRequestsRepository.create.mockRejectedValue(
        new BusinessException(SYSTEM_ERRORS.BAD_REQUEST),
      );

      const result = await service.upsertCarRequestsBulk([newItem]);

      expect(result).toEqual({
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 0,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 1,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: [
          {
            [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
            error: SYSTEM_ERRORS.BAD_REQUEST.message,
          },
        ],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPSERT_BULK_EMPTY, async () => {
      const result = await service.upsertCarRequestsBulk([]);

      expect(result).toEqual({
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 0,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 0,
        [CAR_REQUEST_UPSERT_BULK_RESPONSE_KEYS.FAILED_CAR_REQUESTS]: [],
      });
      expect(mockCarRequestsRepository.findById).not.toHaveBeenCalled();
      expect(mockCarRequestsRepository.create).not.toHaveBeenCalled();
      expect(mockCarRequestsRepository.update).not.toHaveBeenCalled();
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.FIND_ALL, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.RETURNS_LIST_ALL, async () => {
      const rows = [
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
        makeRow(TEST_CAR_REQUEST_IDS.ID2),
      ];
      mockCarRequestsRepository.findMany.mockResolvedValue(rows);

      const result = await service.findAll();

      expect(mockCarRequestsRepository.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(rows);
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.FIND_BY_ID, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.RETURNS_SINGLE_BY_ID, async () => {
      const row = makeRow(TEST_CAR_REQUEST_IDS.ID1);
      mockCarRequestsRepository.findById.mockResolvedValue(row);

      const result = await service.findById(TEST_CAR_REQUEST_IDS.ID1);

      expect(mockCarRequestsRepository.findById).toHaveBeenCalledWith(
        TEST_CAR_REQUEST_IDS.ID1,
      );
      expect(result).toEqual(row);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_BY_ID, async () => {
      mockCarRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() => service.findById(TEST_CAR_REQUEST_IDS.MISSING));
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.GET_CAR_REQUESTS_BY_IDS, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_ALL_FOUND, async () => {
      const rows = [
        makeRow(TEST_CAR_REQUEST_IDS.ONE),
        makeRow(TEST_CAR_REQUEST_IDS.TWO),
      ];
      mockCarRequestsRepository.findByIds.mockResolvedValue(rows);
      const param = `${TEST_CAR_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_REQUEST_IDS.TWO}`;

      const result = await service.getCarRequestsByIds(param);

      expect(mockCarRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_CAR_REQUEST_IDS.ONE,
        TEST_CAR_REQUEST_IDS.TWO,
      ]);
      expect(result).toEqual(rows);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_DEDUPES, async () => {
      mockCarRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_CAR_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_CAR_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_REQUEST_IDS.ONE}`;

      const result = await service.getCarRequestsByIds(param);

      expect(mockCarRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_CAR_REQUEST_IDS.ONE,
      ]);
      expect(result).toHaveLength(2);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_INVALID_TOKENS, async () => {
      mockCarRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_CAR_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_CAR_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_REQUEST_IDS.INVALID}`;

      const result = await service.getCarRequestsByIds(param);

      expect(mockCarRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_CAR_REQUEST_IDS.ONE,
      ]);
      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [
          expect.objectContaining({
            [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE,
          }),
        ],
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_CAR_REQUEST_IDS.INVALID,
            reason: UNFOUND_REQUEST_REASON.INVALID_ID,
          },
        ],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_NOT_FOUND, async () => {
      mockCarRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_CAR_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_CAR_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_REQUEST_IDS.MISSING}`;

      const result = await service.getCarRequestsByIds(param);

      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_CAR_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_MIXED, async () => {
      mockCarRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_CAR_REQUEST_IDS.ONE),
      ]);
      const param = [
        TEST_CAR_REQUEST_IDS.ONE,
        TEST_CAR_REQUEST_IDS.INVALID,
        TEST_CAR_REQUEST_IDS.MISSING,
      ].join(REQUEST_IDS_SEPARATOR);

      const result = await service.getCarRequestsByIds(param);

      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_CAR_REQUEST_IDS.INVALID,
            reason: UNFOUND_REQUEST_REASON.INVALID_ID,
          },
          {
            id: TEST_CAR_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ],
      });
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_EMPTY, async () => {
      const result = await service.getCarRequestsByIds('');

      expect(result).toEqual([]);
      expect(mockCarRequestsRepository.findByIds).not.toHaveBeenCalled();
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE, async () => {
      mockCarRequestsRepository.findByIds.mockResolvedValue([]);

      await expect(
        service.getCarRequestsByIds(TEST_CAR_REQUEST_IDS.MISSING),
      ).rejects.toThrow(BusinessException);

      try {
        await service.getCarRequestsByIds(TEST_CAR_REQUEST_IDS.MISSING);
      } catch (err) {
        const res = (err as BusinessException).getResponse() as {
          error: {
            code: string;
            details?: Record<string, { id: string; reason: string }[] | undefined>;
          };
        };
        expect(res.error.code).toBe(
          CAR_REQUEST_ERRORS.BATCH_NO_CAR_REQUESTS_RESOLVED.code,
        );
        expect(res.error.details?.[GET_BY_IDS_RESPONSE_KEYS.UNFOUND]).toEqual([
          {
            id: TEST_CAR_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ]);
      }
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.UPDATE_CAR_REQUEST, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.UPDATES_CAR_REQUEST, async () => {
      const patch = {
        [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
      };
      const updated = makeRow(TEST_CAR_REQUEST_IDS.ID1, patch);
      mockCarRequestsRepository.findById.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
      );
      mockCarRequestsRepository.update.mockResolvedValue(updated);

      const result = await service.updateCarRequest(
        TEST_CAR_REQUEST_IDS.ID1,
        patch,
      );

      expect(mockCarRequestsRepository.update).toHaveBeenCalledWith(
        { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1 },
        patch,
      );
      expect(result).toEqual(updated);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.UPDATE_CLEARS_WITH_NULL, async () => {
      const patch = { [CAR_REQUEST_FIELDS.OPERATOR_NAME]: null };
      mockCarRequestsRepository.findById.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1),
      );
      mockCarRequestsRepository.update.mockResolvedValue(
        makeRow(TEST_CAR_REQUEST_IDS.ID1, patch),
      );

      await service.updateCarRequest(TEST_CAR_REQUEST_IDS.ID1, patch);

      expect(mockCarRequestsRepository.update).toHaveBeenCalledWith(
        { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1 },
        patch,
      );
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_UPDATE, async () => {
      mockCarRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() =>
        service.updateCarRequest(TEST_CAR_REQUEST_IDS.MISSING, {
          [CAR_REQUEST_FIELDS.OPERATOR_NAME]:
            TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
        }),
      );
      expect(mockCarRequestsRepository.update).not.toHaveBeenCalled();
    });
  });

  describe(CAR_REQUEST_DESCRIBE_NAMES.DELETE_CAR_REQUEST, () => {
    it(CAR_REQUEST_SERVICE_IT_NAMES.DELETES_CAR_REQUEST, async () => {
      const row = makeRow(TEST_CAR_REQUEST_IDS.ID1);
      mockCarRequestsRepository.findById.mockResolvedValue(row);
      mockCarRequestsRepository.delete.mockResolvedValue(row);

      const result = await service.deleteCarRequest(TEST_CAR_REQUEST_IDS.ID1);

      expect(mockCarRequestsRepository.delete).toHaveBeenCalledWith({
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
      });
      expect(result).toEqual(row);
    });

    it(CAR_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_DELETE, async () => {
      mockCarRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() =>
        service.deleteCarRequest(TEST_CAR_REQUEST_IDS.MISSING),
      );
      expect(mockCarRequestsRepository.delete).not.toHaveBeenCalled();
    });
  });
});
