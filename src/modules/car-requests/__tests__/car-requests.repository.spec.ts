/// <reference types="jest" />
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { CarRequestsRepository } from '../repository/car-requests.repository';
import {
  CAR_REQUEST_DESCRIBE_NAMES,
  CAR_REQUEST_FIELDS,
  CAR_REQUEST_REPO_IT_NAMES,
  TEST_CAR_REQUEST_IDS,
  TEST_CAR_REQUEST_VALUES,
} from '@constants/tests/carRequestTests.constants';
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
  [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE,
  [CAR_REQUEST_FIELDS.PLATE_NUMBER]: TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
  [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
};

describe(CAR_REQUEST_DESCRIBE_NAMES.CAR_REQUEST_REPOSITORY, () => {
  let repository: CarRequestsRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    repository = new CarRequestsRepository(
      mockDelegate as never,
      mockEncryptionService as unknown as EncryptionService,
      mockHashService as unknown as HashService,
    );
  });

  it(CAR_REQUEST_REPO_IT_NAMES.CREATE_APPLIES_ENCRYPTION, async () => {
    mockDelegate.create.mockResolvedValue(row);

    const result = await repository.create(row);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalledWith(row);
    expect(mockDelegate.create).toHaveBeenCalledWith({ data: row });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(row);
    expect(mockHashService.hash).not.toHaveBeenCalled();
    expect(result).toEqual(row);
  });

  it(CAR_REQUEST_REPO_IT_NAMES.FIND_BY_ID_RETURNS_DECRYPTED, async () => {
    mockDelegate.findUnique.mockResolvedValue(row);

    const result = await repository.findById(TEST_CAR_REQUEST_IDS.ONE);

    expect(mockDelegate.findUnique).toHaveBeenCalledWith({
      where: { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE },
    });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(row);
    expect(result).toEqual(row);
  });

  it(CAR_REQUEST_REPO_IT_NAMES.FIND_BY_IDS_RETURNS_MATCHING, async () => {
    mockDelegate.findMany.mockResolvedValue([row]);

    const result = await repository.findByIds([
      TEST_CAR_REQUEST_IDS.ONE,
      TEST_CAR_REQUEST_IDS.TWO,
    ]);

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        [CAR_REQUEST_FIELDS.ID]: {
          in: [TEST_CAR_REQUEST_IDS.ONE, TEST_CAR_REQUEST_IDS.TWO],
        },
      },
    });
    expect(result).toEqual([row]);
  });

  it(CAR_REQUEST_REPO_IT_NAMES.UPDATE_RETURNS_DECRYPTED, async () => {
    const patch = {
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
    };
    const updated = { ...row, ...patch };
    mockDelegate.update.mockResolvedValue(updated);

    const result = await repository.update(
      { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE },
      patch,
    );

    expect(mockEncryptionService.encryptObject).toHaveBeenCalledWith(patch);
    expect(mockDelegate.update).toHaveBeenCalledWith({
      where: { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE },
      data: patch,
    });
    expect(result).toEqual(updated);
  });

  it(CAR_REQUEST_REPO_IT_NAMES.DELETE_RETURNS_DECRYPTED, async () => {
    mockDelegate.delete.mockResolvedValue(row);

    const result = await repository.delete({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE,
    });

    expect(mockDelegate.delete).toHaveBeenCalledWith({
      where: { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ONE },
    });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(row);
    expect(result).toEqual(row);
  });

  it(CAR_REQUEST_REPO_IT_NAMES.THROWS_ON_UNIQUE_VIOLATION, async () => {
    mockDelegate.create.mockRejectedValue(createUniqueConstraintPrismaError());

    await expect(repository.create(row)).rejects.toThrow(BusinessException);
  });
});
