/// <reference types="jest" />
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { EntryRequestsRepository } from '../repository/entry-requests.repository';
import {
  ENTRY_REQUEST_DESCRIBE_NAMES,
  ENTRY_REQUEST_FIELDS,
  ENTRY_REQUEST_REPO_IT_NAMES,
  TEST_ENTRY_REQUEST_IDS,
  TEST_ENTRY_REQUEST_VALUES,
} from '@constants/tests/entryRequestTests.constants';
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
  hash: jest.fn(),
};

const row = {
  [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE,
  [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER,
  [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
    TEST_ENTRY_REQUEST_VALUES.CONFIRMATION_OWNER_PHONE,
};

describe(ENTRY_REQUEST_DESCRIBE_NAMES.ENTRY_REQUEST_REPOSITORY, () => {
  let repository: EntryRequestsRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new EntryRequestsRepository(
      mockDelegate as never,
      mockEncryptionService as unknown as EncryptionService,
      mockHashService as unknown as HashService,
    );
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.CREATE_APPLIES_ENCRYPTION, async () => {
    mockDelegate.create.mockResolvedValue(row);

    const result = await repository.create(row);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalledWith(row);
    expect(mockDelegate.create).toHaveBeenCalledWith({ data: row });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(row);
    expect(mockHashService.hash).not.toHaveBeenCalled();
    expect(result).toEqual(row);
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.FIND_BY_ID_RETURNS_DECRYPTED, async () => {
    mockDelegate.findUnique.mockResolvedValue(row);

    const result = await repository.findById(TEST_ENTRY_REQUEST_IDS.ONE);

    expect(mockDelegate.findUnique).toHaveBeenCalledWith({
      where: { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE },
    });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(row);
    expect(result).toEqual(row);
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.FIND_BY_IDS_RETURNS_MATCHING, async () => {
    mockDelegate.findMany.mockResolvedValue([row]);

    const result = await repository.findByIds([
      TEST_ENTRY_REQUEST_IDS.ONE,
      TEST_ENTRY_REQUEST_IDS.TWO,
    ]);

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        [ENTRY_REQUEST_FIELDS.ID]: {
          in: [TEST_ENTRY_REQUEST_IDS.ONE, TEST_ENTRY_REQUEST_IDS.TWO],
        },
      },
    });
    expect(result).toEqual([row]);
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.UPDATE_RETURNS_DECRYPTED, async () => {
    const patch = {
      [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK_2,
    };
    const updated = { ...row, ...patch };
    mockDelegate.update.mockResolvedValue(updated);

    const result = await repository.update(
      { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE },
      patch,
    );

    expect(mockEncryptionService.encryptObject).toHaveBeenCalledWith(patch);
    expect(mockDelegate.update).toHaveBeenCalledWith({
      where: { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE },
      data: patch,
    });
    expect(result).toEqual(updated);
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.DELETE_RETURNS_DECRYPTED, async () => {
    mockDelegate.delete.mockResolvedValue(row);

    const result = await repository.delete({
      [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE,
    });

    expect(mockDelegate.delete).toHaveBeenCalledWith({
      where: { [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ONE },
    });
    expect(result).toEqual(row);
  });

  it(ENTRY_REQUEST_REPO_IT_NAMES.THROWS_ON_UNIQUE_VIOLATION, async () => {
    mockDelegate.create.mockRejectedValue(createUniqueConstraintPrismaError());

    await expect(repository.create(row)).rejects.toThrow(BusinessException);
  });
});
