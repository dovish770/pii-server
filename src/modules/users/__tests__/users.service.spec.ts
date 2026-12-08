/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { USER_ERRORS, USER_FIELDS } from '@constants/modules/user.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import { UsersRepository } from '../repository/users.repository';
import { UsersService } from '../users.service';
import {
  DESCRIBE_NAMES,
  SERVICE_IT_NAMES,
  TEST_HASH,
  TEST_IDS,
  TEST_PHONE_NUMBERS,
  TEST_USER_NAMES
} from '@constants/tests/userTests.constants';

const mockUsersRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findAll: jest.fn(),
  findByIds: jest.fn(),
  findByUserName: jest.fn(),
  findByPhoneNumber: jest.fn(),
  findIdsByPhoneNumber: jest.fn(),
  findIdsByName: jest.fn(),
  findIdsByExactName: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe(DESCRIBE_NAMES.USER_SERVICE, () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: mockUsersRepository },
      ],
    }).compile();
    service = module.get<UsersService>(UsersService);
  });

  describe(DESCRIBE_NAMES.CREATE_USER, () => {
    it(SERVICE_IT_NAMES.RETURNS_CREATE_RESPONSE_NO_HASH, async () => {
      const input = {
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      };
      mockUsersRepository.create.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });

      const result = await service.createUser(input);

      expect(mockUsersRepository.create).toHaveBeenCalledWith({
        ...input,
        [USER_FIELDS.USER_NAME_HASH]: '',
        [USER_FIELDS.PHONE_NUMBER_HASH]: '',
      });
      expect(result).toEqual({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
    });
  });

  describe(DESCRIBE_NAMES.GET_USER_BY_ID, () => {
    it(SERVICE_IT_NAMES.RETURNS_USER_WHEN_FOUND_BY_ID, async () => {
      mockUsersRepository.findById.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });

      const result = await service.getUserById(TEST_IDS.ID1);

      expect(result).toEqual({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
    });

    it(SERVICE_IT_NAMES.THROWS_USER_NOT_FOUND, async () => {
      mockUsersRepository.findById.mockResolvedValue(null);

      await expect(
        service.getUserById(TEST_IDS.ID1),
      ).rejects.toThrow(BusinessException);
      try {
        await service.getUserById(TEST_IDS.ID1);
      } catch (err) {
        expect(err).toBeInstanceOf(BusinessException);
        const res = (err as BusinessException).getResponse() as {
          error: { code: string };
        };
        expect(res.error.code).toBe(USER_ERRORS['USER_NOT_FOUND'].code);
      }
    });
  });

  describe(DESCRIBE_NAMES.FIND_ALL, () => {
    it(SERVICE_IT_NAMES.RETURNS_ALL_USERS, async () => {
      mockUsersRepository.findAll.mockResolvedValue([
        {
          [USER_FIELDS.ID]: TEST_IDS.ID1,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        },
      ]);
      const result = await service.findAll();
      expect(mockUsersRepository.findAll).toHaveBeenCalledWith();
      expect(result).toEqual([
        {
          [USER_FIELDS.ID]: TEST_IDS.ID1,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        },
      ]);
    });
  });

  describe(DESCRIBE_NAMES.UPDATE_USER, () => {
    it(SERVICE_IT_NAMES.UPDATES_USER, async () => {
      mockUsersRepository.findById.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
      mockUsersRepository.update.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
      const result = await service.updateUser(TEST_IDS.ID1, {
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
      });
      expect(mockUsersRepository.update).toHaveBeenCalledWith(
        { id: TEST_IDS.ID1 },
        { [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2 },
      );
      expect(result[USER_FIELDS.USER_NAME]).toBe(TEST_USER_NAMES.U2);
    });

    it(SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_UPDATE, async () => {
      mockUsersRepository.findById.mockResolvedValue(null);
      await expect(
        service.updateUser(TEST_IDS.ID1, { [USER_FIELDS.USER_NAME]: 'x' }),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe(DESCRIBE_NAMES.DELETE_USER, () => {
    it(SERVICE_IT_NAMES.DELETES_USER, async () => {
      mockUsersRepository.findById.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
      mockUsersRepository.delete.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
      const result = await service.deleteUser(TEST_IDS.ID1);
      expect(mockUsersRepository.delete).toHaveBeenCalledWith({ id: TEST_IDS.ID1 });
      expect(result[USER_FIELDS.ID]).toBe(TEST_IDS.ID1);
    });

    it(SERVICE_IT_NAMES.THROWS_NOT_FOUND_ON_DELETE, async () => {
      mockUsersRepository.findById.mockResolvedValue(null);
      await expect(service.deleteUser(TEST_IDS.ID1)).rejects.toThrow(
        BusinessException,
      );
    });
  });

  describe(DESCRIBE_NAMES.UPSERT_USERS_BULK, () => {
    it(SERVICE_IT_NAMES.UPSERT_BULK_CREATES_AND_UPDATES, async () => {
      const input = [
        {
          [USER_FIELDS.ID]: TEST_IDS.ONE,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        },
        {
          [USER_FIELDS.ID]: TEST_IDS.ID1,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
        },
      ];
      mockUsersRepository.findById
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          [USER_FIELDS.ID]: TEST_IDS.ID1,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.ALICE,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.HP,
        });
      mockUsersRepository.create.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ONE,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      });
      mockUsersRepository.update.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
      });

      const result = await service.upsertUsersBulk(input);

      expect(mockUsersRepository.create).toHaveBeenCalledWith({
        ...input[0],
        [USER_FIELDS.USER_NAME_HASH]: '',
        [USER_FIELDS.PHONE_NUMBER_HASH]: '',
      });
      expect(mockUsersRepository.update).toHaveBeenCalledWith(
        { id: TEST_IDS.ID1 },
        {
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
        },
      );
      expect(result).toEqual({
        succeeded: 2,
        failed: 0,
        failedUsers: [],
      });
    });

    it(SERVICE_IT_NAMES.UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE, async () => {
      const input = [
        {
          [USER_FIELDS.ID]: TEST_IDS.ONE,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        },
        {
          [USER_FIELDS.ID]: TEST_IDS.ID1,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
        },
      ];
      mockUsersRepository.findById.mockResolvedValue(null);
      mockUsersRepository.create
        .mockResolvedValueOnce({
          [USER_FIELDS.ID]: TEST_IDS.ONE,
          [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
          [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        })
        .mockRejectedValueOnce(new Error('unique constraint violation'));

      const result = await service.upsertUsersBulk(input);

      expect(mockUsersRepository.create).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        succeeded: 1,
        failed: 1,
        failedUsers: [{ id: TEST_IDS.ID1, error: 'unique constraint violation' }],
      });
    });
  });

  describe(DESCRIBE_NAMES.GET_USERS_BY_IDS, () => {
    const makeUser = (id: string) => ({
      [USER_FIELDS.ID]: id,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HU,
      [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_HASH.H1,
    });
    const toResponse = (id: string) => ({
      [USER_FIELDS.ID]: id,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    });

    it(SERVICE_IT_NAMES.GET_BY_IDS_ALL_FOUND, async () => {
      mockUsersRepository.findByIds.mockResolvedValue([
        makeUser(TEST_IDS.ONE),
        makeUser(TEST_IDS.TWO),
      ]);
      const param = `${TEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_IDS.TWO}`;

      const result = await service.getUsersByIds(param);

      expect(mockUsersRepository.findByIds).toHaveBeenCalledWith([
        TEST_IDS.ONE,
        TEST_IDS.TWO,
      ]);
      expect(result).toEqual([toResponse(TEST_IDS.ONE), toResponse(TEST_IDS.TWO)]);
    });

    it(SERVICE_IT_NAMES.GET_BY_IDS_DEDUPES, async () => {
      mockUsersRepository.findByIds.mockResolvedValue([makeUser(TEST_IDS.ONE)]);
      const param = `${TEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_IDS.ONE}`;

      const result = await service.getUsersByIds(param);

      expect(mockUsersRepository.findByIds).toHaveBeenCalledWith([TEST_IDS.ONE]);
      expect(result).toHaveLength(2);
    });

    it(SERVICE_IT_NAMES.GET_BY_IDS_NOT_FOUND, async () => {
      mockUsersRepository.findByIds.mockResolvedValue([makeUser(TEST_IDS.ONE)]);
      const param = `${TEST_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_IDS.MISSING}`;

      const result = await service.getUsersByIds(param);

      expect(result).toEqual({
        [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [toResponse(TEST_IDS.ONE)],
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          { id: TEST_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
        ],
      });
    });

    it(SERVICE_IT_NAMES.GET_BY_IDS_EMPTY, async () => {
      const result = await service.getUsersByIds('');

      expect(result).toEqual([]);
      expect(mockUsersRepository.findByIds).not.toHaveBeenCalled();
    });

    it(SERVICE_IT_NAMES.GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE, async () => {
      mockUsersRepository.findByIds.mockResolvedValue([]);

      await expect(service.getUsersByIds(TEST_IDS.MISSING)).rejects.toThrow(
        BusinessException,
      );
      try {
        await service.getUsersByIds(TEST_IDS.MISSING);
      } catch (err) {
        const res = (err as BusinessException).getResponse() as {
          error: {
            code: string;
            details?: Record<string, { id: string; reason: string }[] | undefined>;
          };
        };
        expect(res.error.code).toBe(USER_ERRORS.BATCH_NO_USERS_RESOLVED.code);
        expect(res.error.details?.[GET_BY_IDS_RESPONSE_KEYS.UNFOUND]).toEqual([
          { id: TEST_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
        ]);
      }
    });
  });

  describe(DESCRIBE_NAMES.FIND_BY_PHONE, () => {
    it(SERVICE_IT_NAMES.RETURNS_USER_WHEN_FOUND_BY_PHONE, async () => {
      mockUsersRepository.findByPhoneNumber.mockResolvedValue({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
        [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HU,
        [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_HASH.H1,
      });

      const result = await service.findByPhone(TEST_PHONE_NUMBERS.PLUS_1);

      expect(mockUsersRepository.findByPhoneNumber).toHaveBeenCalledWith(
        TEST_PHONE_NUMBERS.PLUS_1,
      );
      expect(result).toEqual({
        [USER_FIELDS.ID]: TEST_IDS.ID1,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_1,
      });
    });

    it(SERVICE_IT_NAMES.RETURNS_FALSE_WHEN_PHONE_NOT_FOUND, async () => {
      mockUsersRepository.findByPhoneNumber.mockResolvedValue(null);

      const result = await service.findByPhone(TEST_PHONE_NUMBERS.PLUS_1);

      expect(result).toBe(false);
    });
  });

  describe(DESCRIBE_NAMES.GET_USER_IDS_BY_KEY, () => {
    beforeEach(() => {
      mockUsersRepository.findIdsByExactName.mockResolvedValue([]);
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_EXACT_MATCH, async () => {
      mockUsersRepository.findIdsByExactName.mockResolvedValue([TEST_IDS.ONE]);

      const result = await service.getUserIdsByKey(TEST_USER_NAMES.TWO_WORDS);

      expect(mockUsersRepository.findIdsByExactName).toHaveBeenCalledWith(
        TEST_USER_NAMES.TWO_WORDS_FIRST,
        TEST_USER_NAMES.TWO_WORDS_LAST,
        TEST_USER_NAMES.TWO_WORDS,
      );
      expect(mockUsersRepository.findIdsByName).not.toHaveBeenCalled();
      expect(result).toEqual([TEST_IDS.ONE]);
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_FALLBACK, async () => {
      mockUsersRepository.findIdsByName.mockResolvedValue([TEST_IDS.ONE, TEST_IDS.TWO]);

      const result = await service.getUserIdsByKey(TEST_USER_NAMES.TWO_WORDS);

      expect(mockUsersRepository.findIdsByExactName).toHaveBeenCalled();
      expect(mockUsersRepository.findIdsByName).toHaveBeenCalledWith(
        [TEST_USER_NAMES.TWO_WORDS_FIRST, TEST_USER_NAMES.TWO_WORDS_LAST],
        TEST_USER_NAMES.TWO_WORDS,
      );
      expect(result).toEqual([TEST_IDS.ONE, TEST_IDS.TWO]);
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_PHONE, async () => {
      mockUsersRepository.findIdsByPhoneNumber.mockResolvedValue([TEST_IDS.ONE]);

      const result = await service.getUserIdsByKey(TEST_PHONE_NUMBERS.INTERNATIONAL);

      expect(mockUsersRepository.findIdsByPhoneNumber).toHaveBeenCalledWith(
        TEST_PHONE_NUMBERS.INTERNATIONAL,
      );
      expect(mockUsersRepository.findIdsByName).not.toHaveBeenCalled();
      expect(result).toEqual([TEST_IDS.ONE]);
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_NAME, async () => {
      mockUsersRepository.findIdsByName.mockResolvedValue([TEST_IDS.ONE, TEST_IDS.TWO]);

      const result = await service.getUserIdsByKey(TEST_USER_NAMES.FULL);

      expect(mockUsersRepository.findIdsByName).toHaveBeenCalledWith(
        TEST_USER_NAMES.THREE_WORDS_LAST_TWO,
        TEST_USER_NAMES.FULL,
      );
      expect(mockUsersRepository.findIdsByPhoneNumber).not.toHaveBeenCalled();
      expect(result).toEqual([TEST_IDS.ONE, TEST_IDS.TWO]);
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_SINGLE_WORD, async () => {
      mockUsersRepository.findIdsByName.mockResolvedValue([TEST_IDS.ONE]);

      await service.getUserIdsByKey(TEST_USER_NAMES.ALICE);

      expect(mockUsersRepository.findIdsByExactName).not.toHaveBeenCalled();
      expect(mockUsersRepository.findIdsByName).toHaveBeenCalledWith(
        [TEST_USER_NAMES.ALICE],
        TEST_USER_NAMES.ALICE,
      );
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_TRIMS, async () => {
      mockUsersRepository.findIdsByPhoneNumber.mockResolvedValue([]);

      await service.getUserIdsByKey(TEST_PHONE_NUMBERS.PADDED_LOCAL);

      expect(mockUsersRepository.findIdsByPhoneNumber).toHaveBeenCalledWith(
        TEST_PHONE_NUMBERS.LOCAL,
      );
    });

    it(SERVICE_IT_NAMES.GET_IDS_BY_KEY_EMPTY, async () => {
      mockUsersRepository.findIdsByName.mockResolvedValue([]);

      const result = await service.getUserIdsByKey(TEST_USER_NAMES.TWO_WORDS);

      expect(result).toEqual([]);
    });
  });
});
