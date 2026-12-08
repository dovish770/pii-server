/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from '../users.controller';
import { UsersService } from '../users.service';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import {
  TEST_IDS,
  TEST_USER_NAMES,
  TEST_PHONE_NUMBERS,
  USER_FIELDS,
  DESCRIBE_NAMES,
  CONTROLLER_IT_NAMES,
} from '@constants/tests/userTests.constants';

const mockUsersService = {
  createUser: jest.fn(),
  findAll: jest.fn(),
  getUserById: jest.fn(),
  login: jest.fn(),
  getUserIdByUsername: jest.fn(),
  findByPhone: jest.fn(),
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
  upsertUsersBulk: jest.fn(),
  getUsersByIds: jest.fn(),
  getUserIdsByKey: jest.fn(),
};

describe(DESCRIBE_NAMES.USER_CONTROLLER, () => {
  let controller: UsersController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    }).compile();
    controller = module.get<UsersController>(UsersController);
  });

  it(CONTROLLER_IT_NAMES.CREATE_USER_DELEGATES, async () => {
    const body = {
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    };
    mockUsersService.createUser.mockResolvedValue({
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    });

    const result = await controller.createUser(body);

    expect(mockUsersService.createUser).toHaveBeenCalledWith(body);
    expect(result).toEqual({
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    });
  });

  it(CONTROLLER_IT_NAMES.GET_USER_BY_ID_USES_PARAM_ID, async () => {
    mockUsersService.getUserById.mockResolvedValue({
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    });
    await controller.getUserById(TEST_IDS.ID1);
    expect(mockUsersService.getUserById).toHaveBeenCalledWith(TEST_IDS.ID1);
  });

  it(CONTROLLER_IT_NAMES.FIND_BY_PHONE_USES_PARAM, async () => {
    const expected = {
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.PLUS_123,
    };
    mockUsersService.findByPhone.mockResolvedValue(expected);

    const result = await controller.findByPhone(TEST_PHONE_NUMBERS.PLUS_123);

    expect(mockUsersService.findByPhone).toHaveBeenCalledWith(
      TEST_PHONE_NUMBERS.PLUS_123,
    );
    expect(result).toEqual(expected);
  });

  it(CONTROLLER_IT_NAMES.FIND_ALL_DELEGATES, async () => {
    const list = [
      {
        [USER_FIELDS.ID]: TEST_IDS.ONE,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      },
    ];
    mockUsersService.findAll.mockResolvedValue(list);
    const result = await controller.findAllUsers();
    expect(mockUsersService.findAll).toHaveBeenCalledWith();
    expect(result).toEqual(list);
  });

  it(CONTROLLER_IT_NAMES.UPDATE_USER_DELEGATES, async () => {
    const body = { [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2 };
    const expected = {
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    };
    mockUsersService.updateUser.mockResolvedValue(expected);
    const result = await controller.updateUser(TEST_IDS.ID1, body);
    expect(mockUsersService.updateUser).toHaveBeenCalledWith(TEST_IDS.ID1, body);
    expect(result).toEqual(expected);
  });

  it(CONTROLLER_IT_NAMES.DELETE_USER_DELEGATES, async () => {
    const expected = {
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    };
    mockUsersService.deleteUser.mockResolvedValue(expected);
    const result = await controller.deleteUser(TEST_IDS.ID1);
    expect(mockUsersService.deleteUser).toHaveBeenCalledWith(TEST_IDS.ID1);
    expect(result).toEqual(expected);
  });

  it(CONTROLLER_IT_NAMES.UPSERT_BULK_DELEGATES, async () => {
    const body = [
      {
        [USER_FIELDS.ID]: TEST_IDS.ONE,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      },
    ];
    const expected = { succeeded: 1, failed: 0, failedUsers: [] };
    mockUsersService.upsertUsersBulk.mockResolvedValue(expected);

    const result = await controller.upsertUsersBulk(body);

    expect(mockUsersService.upsertUsersBulk).toHaveBeenCalledWith(body);
    expect(result).toEqual(expected);
  });

  it(CONTROLLER_IT_NAMES.GET_BY_IDS_USES_PARAM, async () => {
    const row = {
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    };
    mockUsersService.getUsersByIds.mockResolvedValue([row]);

    const result = await controller.getUsersByIds(TEST_IDS.ID1);

    expect(mockUsersService.getUsersByIds).toHaveBeenCalledWith(TEST_IDS.ID1);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([row]);
  });

  it(CONTROLLER_IT_NAMES.GET_BY_IDS_RETURNS_PARTIAL, async () => {
    const row = {
      [USER_FIELDS.ID]: TEST_IDS.ID1,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    };
    const serviceResult = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [row],
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
        { id: TEST_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
      ],
    };
    mockUsersService.getUsersByIds.mockResolvedValue(serviceResult);

    const result = await controller.getUsersByIds(
      `${TEST_IDS.ID1},${TEST_IDS.MISSING}`,
    );

    expect(result).toEqual(serviceResult);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.FOUND);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.UNFOUND);
  });

  it(CONTROLLER_IT_NAMES.GET_IDS_BY_KEY_USES_PARAM, async () => {
    mockUsersService.getUserIdsByKey.mockResolvedValue([TEST_IDS.ONE]);

    const result = await controller.getUserIdsByKey(TEST_USER_NAMES.TWO_WORDS);

    expect(mockUsersService.getUserIdsByKey).toHaveBeenCalledWith(TEST_USER_NAMES.TWO_WORDS);
    expect(result).toEqual([TEST_IDS.ONE]);
  });
});
