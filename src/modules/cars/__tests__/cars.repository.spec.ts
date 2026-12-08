/// <reference types="jest" />
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import { CarsRepository } from '../repository/cars.repository';
import {
  TEST_CAR_IDS,
  TEST_VEHICLE_NUMBERS,
  TEST_CAR_HASH,
  CAR_FIELDS,
  CAR_DESCRIBE_NAMES,
  CAR_REPO_IT_NAMES,
} from '@constants/tests/carTests.constants';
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
  hash: jest.fn((value: string) => `${TEST_CAR_HASH.PREFIX}${value}`),
};

describe(CAR_DESCRIBE_NAMES.CAR_REPOSITORY, () => {
  let repository: CarsRepository;

  beforeEach(async () => {
    jest.clearAllMocks();
    repository = new CarsRepository(
      mockDelegate as never,
      mockEncryptionService as unknown as EncryptionService,
      mockHashService as unknown as HashService,
    );
  });

  it(CAR_REPO_IT_NAMES.CREATE_APPLIES_ENCRYPTION_AND_HASHING, async () => {
    const input = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
    };
    const created = {
      ...input,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: TEST_CAR_HASH.H1,
    };
    mockDelegate.create.mockResolvedValue(created);

    const result = await repository.create(input);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalled();
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_VEHICLE_NUMBERS.V1);
    expect(mockDelegate.create).toHaveBeenCalled();
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(created);
    expect(result).toEqual(created);
  });

  it(CAR_REPO_IT_NAMES.UPDATE_APPLIES_HASHING, async () => {
    const where = { [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE };
    const data = { [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2 };
    const updated = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: TEST_CAR_HASH.H_V1,
    };
    mockDelegate.update.mockResolvedValue(updated);

    await repository.update(where, data);

    expect(mockEncryptionService.encryptObject).toHaveBeenCalled();
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_VEHICLE_NUMBERS.V2);
    expect(mockDelegate.update).toHaveBeenCalledWith({
      where,
      data: expect.any(Object),
    });
  });

  it(CAR_REPO_IT_NAMES.FIND_UNIQUE_RETURNS_DECRYPTED, async () => {
    const entity = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: TEST_CAR_HASH.H1,
    };
    mockDelegate.findUnique.mockResolvedValue(entity);

    const result = await repository.findUnique({
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
    });

    expect(mockDelegate.findUnique).toHaveBeenCalledWith({
      where: { [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE },
    });
    expect(mockEncryptionService.decryptObject).toHaveBeenCalledWith(entity);
    expect(result).toEqual(entity);
  });

  it(CAR_REPO_IT_NAMES.FIND_BY_VEHICLE_NUMBER_HASHED_LOOKUP, async () => {
    mockDelegate.findUnique.mockResolvedValue(null);
    await repository.findByVehicleNumber(TEST_VEHICLE_NUMBERS.PLATE_A);
    expect(mockHashService.hash).toHaveBeenCalledWith(TEST_VEHICLE_NUMBERS.PLATE_A);
    expect(mockDelegate.findUnique).toHaveBeenCalledWith({
      where: {
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: `${TEST_CAR_HASH.PREFIX}${TEST_VEHICLE_NUMBERS.PLATE_A}`,
      },
    });
  });

  it(CAR_REPO_IT_NAMES.FIND_BY_IDS_RETURNS_MATCHING, async () => {
    const row = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: TEST_CAR_HASH.H1,
    };
    mockDelegate.findMany.mockResolvedValue([row]);

    const result = await repository.findByIds([TEST_CAR_IDS.ONE, TEST_CAR_IDS.TWO]);

    expect(mockDelegate.findMany).toHaveBeenCalledWith({
      where: {
        [CAR_FIELDS.ID]: { in: [TEST_CAR_IDS.ONE, TEST_CAR_IDS.TWO] },
      },
    });
    expect(result).toEqual([row]);
  });

  it(CAR_REPO_IT_NAMES.THROWS_ON_UNIQUE_VIOLATION, async () => {
    mockDelegate.create.mockRejectedValue(createUniqueConstraintPrismaError());

    await expect(
      repository.create({
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
      }),
    ).rejects.toThrow(BusinessException);
  });
});
