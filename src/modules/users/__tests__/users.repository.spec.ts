/// <reference types="jest" />
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { UsersRepository } from '../repository/users.repository';
import {
  TEST_IDS,
  TEST_USER_NAMES,
  TEST_PHONE_NUMBERS,
  TEST_HASH,
  USER_FIELDS,
  DESCRIBE_NAMES,
  REPO_IT_NAMES,
} from '@constants/tests/userTests.constants';
import { createUniqueConstraintPrismaError } from '@constants/tests/prismaTestErrors';

const mockDelegate = {
  create: jest.fn(),
  update: jest.fn(),
  findUnique: jest.fn(),
  findMany: jest.fn(),
  delete: jest.fn(),
};

const mockEncryptionService = {
  encryptObject: jest.fn((x: unknown) => x),
  decryptObject: jest.fn((x: unknown) => x),
};

const mockHashService = {
  hash: jest.fn((value: string) => `${TEST_HASH.PREFIX}${value}`),
};

describe(DESCRIBE_NAMES.USER_REPOSITORY, () => {
  let repository: UsersRepository;

  beforeEach(async () => {
    jest.clearAllMocks();
    repository = new UsersRepository(
      mockDelegate as never,
      mockEncryptionService as unknown as EncryptionService,
      mockHashService as unknown as HashService,
    );
  });

  it(REPO_IT_NAMES.CREATE_APPLIES_ENCRYPTION_AND_HASHING, async () => {
    const input = {
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      [USER_FIELDS.USER_NAME_HASH]: '',
      [USER_FIELDS.PHONE_NUMBER_HASH]: '',
    };
    const created = {
      ...input,
      [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_HASH.H1,
      [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.H2,
    };
    mockDelegate.create.mockResolvedValue(created);

    const result = await repository.create(input);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalled();
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_PHONE_NUMBERS.P);
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_USER_NAMES.U);
    expect(mockDelegate.create).toHaveBeenCalled();
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(created);
    expect(result).toEqual(created);
  });

  it(REPO_IT_NAMES.UPDATE_APPLIES_HASHING, async () => {
    const where = { [USER_FIELDS.ID]: TEST_IDS.ONE };
    const data = { [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2 };
    const updated = {
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U2,
      [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.H,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_PHONE_NUMBERS.HP,
    };
    mockDelegate.update.mockResolvedValue(updated);

    await repository.update(where, data);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalled();
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_USER_NAMES.U2);
    expect(mockDelegate.update).toHaveBeenCalledWith({
      where,
      data: expect.any(Object),
    });
  });

  it(REPO_IT_NAMES.FIND_UNIQUE_RETURNS_DECRYPTED, async () => {
    const entity = {
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
      [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HU,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_PHONE_NUMBERS.HP,
    };
    mockDelegate.findUnique.mockResolvedValue(entity);

    const result = await repository.findUnique({
      [USER_FIELDS.ID]: TEST_IDS.ONE,
    });

    expect(mockDelegate.findUnique).toHaveBeenCalledWith({
      where: { [USER_FIELDS.ID]: TEST_IDS.ONE },
    });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(entity);
    expect(result).toEqual(entity);
  });

  it(REPO_IT_NAMES.FIND_BY_USER_NAME_HASHED_LOOKUP, async () => {
    mockDelegate.findMany.mockResolvedValue([]);
    await repository.findByUserName(TEST_USER_NAMES.ALICE);
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_USER_NAMES.ALICE);
    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: { [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HASH_ALICE },
      take: 1,
    });
  });

  it(REPO_IT_NAMES.FIND_BY_USER_NAME_RETURNS_FIRST_MATCH, async () => {
    const first = {
      [USER_FIELDS.ID]: TEST_IDS.ONE,
      [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.ALICE,
      [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HASH_ALICE,
      [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
      [USER_FIELDS.PHONE_NUMBER_HASH]: TEST_PHONE_NUMBERS.HP,
    };
    mockDelegate.findMany.mockResolvedValue([first]);

    const result = await repository.findByUserName(TEST_USER_NAMES.ALICE);

    expect(result).toEqual(first);
  });

  it(REPO_IT_NAMES.THROWS_ON_UNIQUE_VIOLATION, async () => {
    mockDelegate.create.mockRejectedValue(createUniqueConstraintPrismaError());

    await expect(
      repository.create({
        [USER_FIELDS.ID]: TEST_IDS.ONE,
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.U,
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        [USER_FIELDS.USER_NAME_HASH]: '',
        [USER_FIELDS.PHONE_NUMBER_HASH]: '',
      }),
    ).rejects.toThrow(BusinessException);
  });

  const createInput = (userName: string) => ({
    [USER_FIELDS.ID]: TEST_IDS.ONE,
    [USER_FIELDS.USER_NAME]: userName,
    [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
    [USER_FIELDS.USER_NAME_HASH]: '',
    [USER_FIELDS.PHONE_NUMBER_HASH]: '',
  });

  it(REPO_IT_NAMES.CREATE_HASHES_NAME_PARTS, async () => {
    mockDelegate.create.mockImplementation(({ data }) => Promise.resolve(data));

    await repository.create(createInput(TEST_USER_NAMES.FULL));

    expect(mockDelegate.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        [USER_FIELDS.FIRST_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.FULL_FIRST}`,
        [USER_FIELDS.LAST_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.FULL_LAST}`,
        [USER_FIELDS.USER_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.FULL}`,
      }),
    });
  });

  it(REPO_IT_NAMES.CREATE_SINGLE_WORD_NAME_PARTS_NULL, async () => {
    mockDelegate.create.mockImplementation(({ data }) => Promise.resolve(data));

    await repository.create(createInput(TEST_USER_NAMES.ALICE));

    expect(mockDelegate.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        [USER_FIELDS.FIRST_NAME_HASH]: null,
        [USER_FIELDS.LAST_NAME_HASH]: null,
        [USER_FIELDS.USER_NAME_HASH]: TEST_HASH.HASH_ALICE,
      }),
    });
  });

  it(REPO_IT_NAMES.UPDATE_HASHES_NAME_PARTS, async () => {
    mockDelegate.update.mockImplementation(({ data }) => Promise.resolve(data));

    await repository.update(
      { [USER_FIELDS.ID]: TEST_IDS.ONE },
      { [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.TWO_WORDS },
    );

    expect(mockDelegate.update).toHaveBeenCalledWith({
      where: expect.any(Object),
      data: {
        [USER_FIELDS.USER_NAME]: TEST_USER_NAMES.TWO_WORDS,
        [USER_FIELDS.USER_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS}`,
        [USER_FIELDS.FIRST_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_FIRST}`,
        [USER_FIELDS.LAST_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_LAST}`,
      },
    });
  });

  it(REPO_IT_NAMES.UPDATE_WITHOUT_NAME_KEEPS_NAME_PARTS, async () => {
    mockDelegate.update.mockImplementation(({ data }) => Promise.resolve(data));

    await repository.update(
      { [USER_FIELDS.ID]: TEST_IDS.ONE },
      { [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P },
    );

    expect(mockDelegate.update).toHaveBeenCalledWith({
      where: expect.any(Object),
      data: {
        [USER_FIELDS.PHONE_NUMBER]: TEST_PHONE_NUMBERS.P,
        [USER_FIELDS.PHONE_NUMBER_HASH]: `${TEST_HASH.PREFIX}${TEST_PHONE_NUMBERS.P}`,
      },
    });
  });

  it(REPO_IT_NAMES.SET_NAME_PART_HASHES_WRITES_ONLY_HASHES, async () => {
    mockDelegate.update.mockImplementation(({ data }) => Promise.resolve(data));
    const hashes = repository.hashUserNameParts(TEST_USER_NAMES.FULL);

    await repository.setUserNamePartHashes(TEST_IDS.ONE, hashes);

    expect(mockDelegate.update).toHaveBeenCalledWith({
      where: { [USER_FIELDS.ID]: TEST_IDS.ONE },
      data: hashes,
    });
  });

  it(REPO_IT_NAMES.FIND_IDS_BY_PHONE_HASHED_LOOKUP, async () => {
    mockDelegate.findMany.mockResolvedValue([{ [USER_FIELDS.ID]: TEST_IDS.ONE }]);

    const result = await repository.findIdsByPhoneNumber(TEST_PHONE_NUMBERS.LOCAL);

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        [USER_FIELDS.PHONE_NUMBER_HASH]: `${TEST_HASH.PREFIX}${TEST_PHONE_NUMBERS.LOCAL}`,
      },
      select: { [USER_FIELDS.ID]: true },
      orderBy: { [USER_FIELDS.ID]: 'asc' },
    });
    expect(result).toEqual([TEST_IDS.ONE]);
  });

  it(REPO_IT_NAMES.FIND_IDS_BY_NAME_HASHED_LOOKUP, async () => {
    mockDelegate.findMany.mockResolvedValue([
      { [USER_FIELDS.ID]: TEST_IDS.ONE },
      { [USER_FIELDS.ID]: TEST_IDS.TWO },
    ]);
    const wordHashes = [
      `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_FIRST}`,
      `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_LAST}`,
    ];

    const result = await repository.findIdsByName(
      [TEST_USER_NAMES.TWO_WORDS_FIRST, TEST_USER_NAMES.TWO_WORDS_LAST],
      TEST_USER_NAMES.TWO_WORDS,
    );

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          { [USER_FIELDS.FIRST_NAME_HASH]: { in: wordHashes } },
          { [USER_FIELDS.LAST_NAME_HASH]: { in: wordHashes } },
          { [USER_FIELDS.USER_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS}` },
        ],
      },
      select: { [USER_FIELDS.ID]: true },
      orderBy: { [USER_FIELDS.ID]: 'asc' },
    });
    expect(result).toEqual([TEST_IDS.ONE, TEST_IDS.TWO]);
  });

  it(REPO_IT_NAMES.FIND_IDS_BY_EXACT_NAME_HASHED_LOOKUP, async () => {
    mockDelegate.findMany.mockResolvedValue([{ [USER_FIELDS.ID]: TEST_IDS.ONE }]);
    const firstHash = `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_FIRST}`;
    const secondHash = `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS_LAST}`;

    const result = await repository.findIdsByExactName(
      TEST_USER_NAMES.TWO_WORDS_FIRST,
      TEST_USER_NAMES.TWO_WORDS_LAST,
      TEST_USER_NAMES.TWO_WORDS,
    );

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          {
            [USER_FIELDS.FIRST_NAME_HASH]: firstHash,
            [USER_FIELDS.LAST_NAME_HASH]: secondHash,
          },
          {
            [USER_FIELDS.FIRST_NAME_HASH]: secondHash,
            [USER_FIELDS.LAST_NAME_HASH]: firstHash,
          },
          { [USER_FIELDS.FIRST_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS}` },
          { [USER_FIELDS.USER_NAME_HASH]: `${TEST_HASH.PREFIX}${TEST_USER_NAMES.TWO_WORDS}` },
        ],
      },
      select: { [USER_FIELDS.ID]: true },
      orderBy: { [USER_FIELDS.ID]: 'asc' },
    });
    expect(result).toEqual([TEST_IDS.ONE]);
  });

  it(REPO_IT_NAMES.FIND_IDS_BY_NAME_DEDUPES_WORDS, async () => {
    mockDelegate.findMany.mockResolvedValue([]);

    await repository.findIdsByName(
      [TEST_USER_NAMES.FULL_LAST, TEST_USER_NAMES.FULL_LAST],
      TEST_USER_NAMES.REPEATED_WORDS,
    );

    const hashedWords = mockHashService.hash.mock.calls.filter(
      ([value]) => value === TEST_USER_NAMES.FULL_LAST,
    );
    expect(hashedWords).toHaveLength(1);
  });
});
