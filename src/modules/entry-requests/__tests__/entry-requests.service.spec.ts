/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { SYSTEM_ERRORS } from '@constants/api.constants';
import { ENTRY_REQUEST_ERRORS } from '@constants/modules/entry-request.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import { EntryRequestsRepository } from '../repository/entry-requests.repository';
import { EntryRequestsService } from '../entry-requests.service';
import {
  ENTRY_REQUEST_DESCRIBE_NAMES,
  ENTRY_REQUEST_FIELDS,
  ENTRY_REQUEST_SERVICE_IT_NAMES,
  TEST_ENTRY_REQUEST_IDS,
  TEST_ENTRY_REQUEST_VALUES,
} from '@constants/tests/entryRequestTests.constants';

const mockEntryRequestsRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByIds: jest.fn(),
  findMany: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

/** A stored row: required columns set, nullable ones as null unless overridden. */
function makeRow(id: string, overrides: Record<string, string | null> = {}) {
  return {
    [ENTRY_REQUEST_FIELDS.ID]: id,
    [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER,
    [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
      TEST_ENTRY_REQUEST_VALUES.CONFIRMATION_OWNER_PHONE,
    [ENTRY_REQUEST_FIELDS.RANK]: null,
    [ENTRY_REQUEST_FIELDS.VEHICLE_NUMBER]: null,
    [ENTRY_REQUEST_FIELDS.MILITARY_ID]: null,
    [ENTRY_REQUEST_FIELDS.ESCORT_MILITARY_ID]: null,
    [ENTRY_REQUEST_FIELDS.ESCORT_PHONE]: null,
    ...overrides,
  };
}

const requiredInput = {
  [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1,
  [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER,
  [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
    TEST_ENTRY_REQUEST_VALUES.CONFIRMATION_OWNER_PHONE,
};

/** Asserts the call rejects with ENTRY_REQUEST_NOT_FOUND, not merely any BusinessException. */
async function expectNotFound(run: () => Promise<unknown>): Promise<void> {
  await expect(run()).rejects.toBeInstanceOf(BusinessException);
  await run().catch((err: unknown) => {
    const body = (err as BusinessException).getResponse() as {
      error: { code: string };
    };
    expect(body.error.code).toBe(
      ENTRY_REQUEST_ERRORS.ENTRY_REQUEST_NOT_FOUND.code,
    );
  });
}

describe(ENTRY_REQUEST_DESCRIBE_NAMES.ENTRY_REQUEST_SERVICE, () => {
  let service: EntryRequestsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntryRequestsService,
        {
          provide: EntryRequestsRepository,
          useValue: mockEntryRequestsRepository,
        },
      ],
    }).compile();
    service = module.get<EntryRequestsService>(EntryRequestsService);
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.CREATE_ENTRY_REQUEST, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.CREATES_WITH_ALL_FIELDS, async () => {
      const input = {
        ...requiredInput,
        [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK,
        [ENTRY_REQUEST_FIELDS.VEHICLE_NUMBER]:
          TEST_ENTRY_REQUEST_VALUES.VEHICLE_NUMBER,
        [ENTRY_REQUEST_FIELDS.MILITARY_ID]:
          TEST_ENTRY_REQUEST_VALUES.MILITARY_ID,
        [ENTRY_REQUEST_FIELDS.ESCORT_MILITARY_ID]:
          TEST_ENTRY_REQUEST_VALUES.ESCORT_MILITARY_ID,
        [ENTRY_REQUEST_FIELDS.ESCORT_PHONE]:
          TEST_ENTRY_REQUEST_VALUES.ESCORT_PHONE,
      };
      mockEntryRequestsRepository.create.mockResolvedValue(input);

      const result = await service.createEntryRequest(input);

      expect(mockEntryRequestsRepository.create).toHaveBeenCalledWith(input);
      expect(result).toEqual(input);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.CREATES_WITH_REQUIRED_ONLY, async () => {
      mockEntryRequestsRepository.create.mockResolvedValue(
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1),
      );

      await service.createEntryRequest(requiredInput);

      expect(mockEntryRequestsRepository.create).toHaveBeenCalledWith(
        requiredInput,
      );
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.OMITS_UNSENT_FIELDS, async () => {
      const input = {
        ...requiredInput,
        [ENTRY_REQUEST_FIELDS.RANK]: null,
      };
      mockEntryRequestsRepository.create.mockResolvedValue(
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1),
      );

      await service.createEntryRequest(input);

      expect(mockEntryRequestsRepository.create).toHaveBeenCalledWith(input);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.THROWS_WHEN_REPOSITORY_THROWS, async () => {
      mockEntryRequestsRepository.create.mockRejectedValue(
        new BusinessException(SYSTEM_ERRORS.BAD_REQUEST),
      );

      await expect(
        service.createEntryRequest(requiredInput),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.FIND_ALL, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.RETURNS_LIST_ALL, async () => {
      const rows = [
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1),
        makeRow(TEST_ENTRY_REQUEST_IDS.ID2),
      ];
      mockEntryRequestsRepository.findMany.mockResolvedValue(rows);

      const result = await service.findAll();

      expect(mockEntryRequestsRepository.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(rows);
    });
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.FIND_BY_ID, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.RETURNS_SINGLE_BY_ID, async () => {
      const row = makeRow(TEST_ENTRY_REQUEST_IDS.ID1);
      mockEntryRequestsRepository.findById.mockResolvedValue(row);

      const result = await service.findById(TEST_ENTRY_REQUEST_IDS.ID1);

      expect(mockEntryRequestsRepository.findById).toHaveBeenCalledWith(
        TEST_ENTRY_REQUEST_IDS.ID1,
      );
      expect(result).toEqual(row);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_BY_ID, async () => {
      mockEntryRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() =>
        service.findById(TEST_ENTRY_REQUEST_IDS.MISSING),
      );
    });
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.GET_ENTRY_REQUESTS_BY_IDS, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_ALL_FOUND, async () => {
      const rows = [
        makeRow(TEST_ENTRY_REQUEST_IDS.ONE),
        makeRow(TEST_ENTRY_REQUEST_IDS.TWO),
      ];
      mockEntryRequestsRepository.findByIds.mockResolvedValue(rows);
      const param = `${TEST_ENTRY_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_ENTRY_REQUEST_IDS.TWO}`;

      const result = await service.getEntryRequestsByIds(param);

      expect(mockEntryRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_ENTRY_REQUEST_IDS.ONE,
        TEST_ENTRY_REQUEST_IDS.TWO,
      ]);
      expect(result).toEqual(rows);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_DEDUPES, async () => {
      mockEntryRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_ENTRY_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_ENTRY_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_ENTRY_REQUEST_IDS.ONE}`;

      const result = await service.getEntryRequestsByIds(param);

      expect(mockEntryRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_ENTRY_REQUEST_IDS.ONE,
      ]);
      expect(result).toHaveLength(2);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_INVALID_TOKENS, async () => {
      mockEntryRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_ENTRY_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_ENTRY_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_ENTRY_REQUEST_IDS.INVALID}`;

      const result = await service.getEntryRequestsByIds(param);

      expect(mockEntryRequestsRepository.findByIds).toHaveBeenCalledWith([
        TEST_ENTRY_REQUEST_IDS.ONE,
      ]);
      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [
          expect.objectContaining({
            [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE,
          }),
        ],
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_ENTRY_REQUEST_IDS.INVALID,
            reason: UNFOUND_REQUEST_REASON.INVALID_ID,
          },
        ],
      });
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_NOT_FOUND, async () => {
      mockEntryRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_ENTRY_REQUEST_IDS.ONE),
      ]);
      const param = `${TEST_ENTRY_REQUEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_ENTRY_REQUEST_IDS.MISSING}`;

      const result = await service.getEntryRequestsByIds(param);

      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_ENTRY_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ],
      });
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_MIXED, async () => {
      mockEntryRequestsRepository.findByIds.mockResolvedValue([
        makeRow(TEST_ENTRY_REQUEST_IDS.ONE),
      ]);
      const param = [
        TEST_ENTRY_REQUEST_IDS.ONE,
        TEST_ENTRY_REQUEST_IDS.INVALID,
        TEST_ENTRY_REQUEST_IDS.MISSING,
      ].join(REQUEST_IDS_SEPARATOR);

      const result = await service.getEntryRequestsByIds(param);

      expect(result).toMatchObject({
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          {
            id: TEST_ENTRY_REQUEST_IDS.INVALID,
            reason: UNFOUND_REQUEST_REASON.INVALID_ID,
          },
          {
            id: TEST_ENTRY_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ],
      });
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_EMPTY, async () => {
      const result = await service.getEntryRequestsByIds('');

      expect(result).toEqual([]);
      expect(mockEntryRequestsRepository.findByIds).not.toHaveBeenCalled();
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE, async () => {
      mockEntryRequestsRepository.findByIds.mockResolvedValue([]);

      await expect(
        service.getEntryRequestsByIds(TEST_ENTRY_REQUEST_IDS.MISSING),
      ).rejects.toThrow(BusinessException);

      try {
        await service.getEntryRequestsByIds(TEST_ENTRY_REQUEST_IDS.MISSING);
      } catch (err) {
        const res = (err as BusinessException).getResponse() as {
          error: {
            code: string;
            details?: Record<string, { id: string; reason: string }[] | undefined>;
          };
        };
        expect(res.error.code).toBe(
          ENTRY_REQUEST_ERRORS.BATCH_NO_ENTRY_REQUESTS_RESOLVED.code,
        );
        expect(res.error.details?.[GET_BY_IDS_RESPONSE_KEYS.UNFOUND]).toEqual([
          {
            id: TEST_ENTRY_REQUEST_IDS.MISSING,
            reason: UNFOUND_REQUEST_REASON.NOT_FOUND,
          },
        ]);
      }
    });
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.UPDATE_ENTRY_REQUEST, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.UPDATES_ENTRY_REQUEST, async () => {
      const patch = {
        [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK_2,
      };
      const updated = makeRow(TEST_ENTRY_REQUEST_IDS.ID1, patch);
      mockEntryRequestsRepository.findById.mockResolvedValue(
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1),
      );
      mockEntryRequestsRepository.update.mockResolvedValue(updated);

      const result = await service.updateEntryRequest(
        TEST_ENTRY_REQUEST_IDS.ID1,
        patch,
      );

      expect(mockEntryRequestsRepository.update).toHaveBeenCalledWith(
        { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1 },
        patch,
      );
      expect(result).toEqual(updated);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.UPDATE_CLEARS_WITH_NULL, async () => {
      const patch = { [ENTRY_REQUEST_FIELDS.ESCORT_PHONE]: null };
      mockEntryRequestsRepository.findById.mockResolvedValue(
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1),
      );
      mockEntryRequestsRepository.update.mockResolvedValue(
        makeRow(TEST_ENTRY_REQUEST_IDS.ID1, patch),
      );

      await service.updateEntryRequest(TEST_ENTRY_REQUEST_IDS.ID1, patch);

      expect(mockEntryRequestsRepository.update).toHaveBeenCalledWith(
        { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1 },
        patch,
      );
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_UPDATE, async () => {
      mockEntryRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() =>
        service.updateEntryRequest(TEST_ENTRY_REQUEST_IDS.MISSING, {
          [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK_2,
        }),
      );
      expect(mockEntryRequestsRepository.update).not.toHaveBeenCalled();
    });
  });

  describe(ENTRY_REQUEST_DESCRIBE_NAMES.DELETE_ENTRY_REQUEST, () => {
    it(ENTRY_REQUEST_SERVICE_IT_NAMES.DELETES_ENTRY_REQUEST, async () => {
      const row = makeRow(TEST_ENTRY_REQUEST_IDS.ID1);
      mockEntryRequestsRepository.findById.mockResolvedValue(row);
      mockEntryRequestsRepository.delete.mockResolvedValue(row);

      const result = await service.deleteEntryRequest(
        TEST_ENTRY_REQUEST_IDS.ID1,
      );

      expect(mockEntryRequestsRepository.delete).toHaveBeenCalledWith({
        [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1,
      });
      expect(result).toEqual(row);
    });

    it(ENTRY_REQUEST_SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_DELETE, async () => {
      mockEntryRequestsRepository.findById.mockResolvedValue(null);

      await expectNotFound(() =>
        service.deleteEntryRequest(TEST_ENTRY_REQUEST_IDS.MISSING),
      );
      expect(mockEntryRequestsRepository.delete).not.toHaveBeenCalled();
    });
  });
});
