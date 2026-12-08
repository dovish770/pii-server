/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { API_ERROR_CODES, API_HTTP_STATUS_CODES } from '@constants/api.constants';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import {
  CAR_ERRORS,
  CAR_FIELDS,
  CAR_UPSERT_BULK_RESPONSE_KEYS,
} from '@constants/modules/car.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';
import { CarsRepository } from '../repository/cars.repository';
import { CarsService } from '../cars.service';
import {
  CAR_DESCRIBE_NAMES,
  CAR_SERVICE_IT_NAMES,
  TEST_CAR_IDS,
  TEST_VEHICLE_NUMBERS,
  TEST_CAR_ERROR_MESSAGES,
  TEST_CAR_HASH,
} from '@constants/tests/carTests.constants';

const mockCarsRepository = {
  findMany: jest.fn(),
  findById: jest.fn(),
  findByIds: jest.fn(),
  findByVehicleNumber: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

describe(CAR_DESCRIBE_NAMES.CAR_SERVICE, () => {
  let service: CarsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CarsService,
        { provide: CarsRepository, useValue: mockCarsRepository },
      ],
    }).compile();
    service = module.get<CarsService>(CarsService);
  });

  describe(CAR_DESCRIBE_NAMES.CREATE_CAR, () => {
    const createInput = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };

    it(CAR_SERVICE_IT_NAMES.CREATES_CAR, async () => {
      const created = {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      };
      mockCarsRepository.create.mockResolvedValue(created);

      const result = await service.createCar(createInput);

      expect(mockCarsRepository.create).toHaveBeenCalledWith({
        ...createInput,
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
      });
      expect(result).toEqual({
        [CAR_FIELDS.ID]: created.id,
        [CAR_FIELDS.VEHICLE_NUMBER]: created.vehicle_number,
      });
    });

    it(CAR_SERVICE_IT_NAMES.THROWS_VEHICLE_NUMBER_EXISTS, async () => {
      mockCarsRepository.create.mockRejectedValue(
        new BusinessException({
          code: API_ERROR_CODES.PRISMA_ERROR,
          message: 'x',
          httpStatus: 400,
          details: { target: [CAR_FIELDS.VEHICLE_NUMBER_HASH] },
        }),
      );

      await expect(service.createCar(createInput)).rejects.toThrow(BusinessException);
      try {
        await service.createCar(createInput);
      } catch (err) {
        const res = (err as BusinessException).getResponse() as {
          error: { code: string };
        };
        expect(res.error.code).toBe(CAR_ERRORS.VEHICLE_NUMBER_ALREADY_EXISTS.code);
      }
    });

    it(CAR_SERVICE_IT_NAMES.RETHROWS_NON_UNIQUE_ERRORS, async () => {
      mockCarsRepository.create.mockRejectedValue(
        new BusinessException({
          code: API_ERROR_CODES.PRISMA_ERROR,
          message: 'x',
          httpStatus: 400,
          details: { target: [CAR_FIELDS.ID] },
        }),
      );

      await expect(service.createCar(createInput)).rejects.toThrow(BusinessException);
    });
  });

  describe(CAR_DESCRIBE_NAMES.GET_ALL_CARS, () => {
    it(CAR_SERVICE_IT_NAMES.RETURNS_ALL_CARS, async () => {
      const cars = [
        {
          [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
          [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
        },
      ];
      mockCarsRepository.findMany.mockResolvedValue(cars);

      const result = await service.getAllCars();

      expect(mockCarsRepository.findMany).toHaveBeenCalledWith();
      expect(result).toEqual([
        {
          [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
          [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
        },
      ]);
    });
  });

  describe(CAR_DESCRIBE_NAMES.GET_CAR_BY_VEHICLE_NUMBER, () => {
    it(CAR_SERVICE_IT_NAMES.RETURNS_CAR_BY_VEHICLE_NUMBER, async () => {
      const car = {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ID1,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      };
      mockCarsRepository.findByVehicleNumber.mockResolvedValue(car);

      const result = await service.getCarByVehicleNumber(TEST_VEHICLE_NUMBERS.V1);

      expect(result).toEqual({
        [CAR_FIELDS.ID]: car.id,
        [CAR_FIELDS.VEHICLE_NUMBER]: car.vehicle_number,
      });
    });

    it(CAR_SERVICE_IT_NAMES.THROWS_CAR_NOT_FOUND, async () => {
      mockCarsRepository.findByVehicleNumber.mockResolvedValue(null);

      await expect(
        service.getCarByVehicleNumber(TEST_VEHICLE_NUMBERS.PLATE_A),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe(CAR_DESCRIBE_NAMES.GET_CAR_BY_ID, () => {
    it(CAR_SERVICE_IT_NAMES.RETURNS_CAR_BY_ID, async () => {
      const car = {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      };
      mockCarsRepository.findById.mockResolvedValue(car);
      const result = await service.getCarById(TEST_CAR_IDS.ONE);
      expect(mockCarsRepository.findById).toHaveBeenCalledWith(TEST_CAR_IDS.ONE);
      expect(result).toEqual({
        [CAR_FIELDS.ID]: car.id,
        [CAR_FIELDS.VEHICLE_NUMBER]: car.vehicle_number,
      });
    });

    it(CAR_SERVICE_IT_NAMES.THROWS_CAR_NOT_FOUND_BY_ID, async () => {
      mockCarsRepository.findById.mockResolvedValue(null);
      await expect(
        service.getCarById(TEST_CAR_IDS.ID1),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe(CAR_DESCRIBE_NAMES.UPDATE_CAR, () => {
    it(CAR_SERVICE_IT_NAMES.UPDATES_CAR, async () => {
      mockCarsRepository.findById.mockResolvedValue({
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      });
      const updated = {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
      };
      mockCarsRepository.update.mockResolvedValue(updated);
      const result = await service.updateCar(TEST_CAR_IDS.ONE, {
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
      });
      expect(mockCarsRepository.update).toHaveBeenCalledWith(
        { id: TEST_CAR_IDS.ONE },
        { [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2 },
      );
      expect(result[CAR_FIELDS.VEHICLE_NUMBER]).toBe(TEST_VEHICLE_NUMBERS.V2);
    });
  });

  describe(CAR_DESCRIBE_NAMES.DELETE_CAR, () => {
    it(CAR_SERVICE_IT_NAMES.DELETES_CAR, async () => {
      const car = {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      };
      mockCarsRepository.findById.mockResolvedValue(car);
      mockCarsRepository.delete.mockResolvedValue(car);
      const result = await service.deleteCar(TEST_CAR_IDS.ONE);
      expect(mockCarsRepository.delete).toHaveBeenCalledWith({
        id: TEST_CAR_IDS.ONE,
      });
      expect(result[CAR_FIELDS.ID]).toBe(TEST_CAR_IDS.ONE);
    });
  });

  describe(CAR_DESCRIBE_NAMES.UPSERT_CARS_BULK, () => {
    const upsertInput = [
      {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      },
      {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ID1,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
      },
    ];

    it(CAR_SERVICE_IT_NAMES.UPSERT_BULK_CREATES_AND_UPDATES, async () => {
      mockCarsRepository.findById
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          [CAR_FIELDS.ID]: TEST_CAR_IDS.ID1,
          [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.PLATE_A,
        });
      mockCarsRepository.create.mockResolvedValue(upsertInput[0]);
      mockCarsRepository.update.mockResolvedValue(upsertInput[1]);

      const result = await service.upsertCarsBulk(upsertInput);

      expect(mockCarsRepository.create).toHaveBeenCalledWith({
        ...upsertInput[0],
        [CAR_FIELDS.VEHICLE_NUMBER_HASH]: '',
      });
      expect(mockCarsRepository.update).toHaveBeenCalledWith(
        { id: TEST_CAR_IDS.ID1 },
        {
          [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
        },
      );
      expect(result).toEqual({
        [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 2,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 0,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: [],
      });
    });

    it(CAR_SERVICE_IT_NAMES.UPSERT_BULK_RETURNS_PARTIAL_ON_FAILURE, async () => {
      mockCarsRepository.findById.mockResolvedValue(null);
      mockCarsRepository.create
        .mockResolvedValueOnce(upsertInput[0])
        .mockRejectedValueOnce(new Error(TEST_CAR_ERROR_MESSAGES.UNIQUE_CONSTRAINT));

      const result = await service.upsertCarsBulk(upsertInput);

      expect(mockCarsRepository.create).toHaveBeenCalledTimes(2);
      expect(result).toEqual({
        [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 1,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 1,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: [
          {
            [CAR_FIELDS.ID]: TEST_CAR_IDS.ID1,
            error: TEST_CAR_ERROR_MESSAGES.UNIQUE_CONSTRAINT,
          },
        ],
      });
    });

    it(CAR_SERVICE_IT_NAMES.UPSERT_BULK_REPORTS_VEHICLE_NUMBER_CONFLICT, async () => {
      mockCarsRepository.findById.mockResolvedValue(null);
      mockCarsRepository.create.mockRejectedValue(
        new BusinessException({
          code: API_ERROR_CODES.PRISMA_ERROR,
          message: TEST_CAR_ERROR_MESSAGES.UNIQUE_CONSTRAINT,
          httpStatus: API_HTTP_STATUS_CODES.BAD_REQUEST,
          details: { target: [CAR_FIELDS.VEHICLE_NUMBER_HASH] },
        }),
      );

      const result = await service.upsertCarsBulk([upsertInput[0]]);

      expect(result).toEqual({
        [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 0,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 1,
        [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: [
          {
            [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
            error: CAR_ERRORS.VEHICLE_NUMBER_ALREADY_EXISTS.message,
          },
        ],
      });
    });
  });

  describe(CAR_DESCRIBE_NAMES.GET_CARS_BY_IDS, () => {
    const makeCar = (id: string) => ({
      [CAR_FIELDS.ID]: id,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      [CAR_FIELDS.VEHICLE_NUMBER_HASH]: TEST_CAR_HASH.H1,
    });
    const toResponse = (id: string) => ({
      [CAR_FIELDS.ID]: id,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    });

    it(CAR_SERVICE_IT_NAMES.GET_BY_IDS_ALL_FOUND, async () => {
      mockCarsRepository.findByIds.mockResolvedValue([
        makeCar(TEST_CAR_IDS.ONE),
        makeCar(TEST_CAR_IDS.TWO),
      ]);
      const param = `${TEST_CAR_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_IDS.TWO}`;

      const result = await service.getCarsByIds(param);

      expect(mockCarsRepository.findByIds).toHaveBeenCalledWith([
        TEST_CAR_IDS.ONE,
        TEST_CAR_IDS.TWO,
      ]);
      expect(result).toEqual([toResponse(TEST_CAR_IDS.ONE), toResponse(TEST_CAR_IDS.TWO)]);
    });

    it(CAR_SERVICE_IT_NAMES.GET_BY_IDS_DEDUPES, async () => {
      mockCarsRepository.findByIds.mockResolvedValue([makeCar(TEST_CAR_IDS.ONE)]);
      const param = `${TEST_CAR_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_IDS.ONE}`;

      const result = await service.getCarsByIds(param);

      expect(mockCarsRepository.findByIds).toHaveBeenCalledWith([TEST_CAR_IDS.ONE]);
      expect(result).toHaveLength(2);
    });

    it(CAR_SERVICE_IT_NAMES.GET_BY_IDS_NOT_FOUND, async () => {
      mockCarsRepository.findByIds.mockResolvedValue([makeCar(TEST_CAR_IDS.ONE)]);
      const param = `${TEST_CAR_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_IDS.MISSING}`;

      const result = await service.getCarsByIds(param);

      expect(result).toEqual({
        [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [toResponse(TEST_CAR_IDS.ONE)],
        [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
          { id: TEST_CAR_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
        ],
      });
    });

    it(CAR_SERVICE_IT_NAMES.GET_BY_IDS_EMPTY, async () => {
      const result = await service.getCarsByIds('');

      expect(result).toEqual([]);
      expect(mockCarsRepository.findByIds).not.toHaveBeenCalled();
    });

    it(CAR_SERVICE_IT_NAMES.GET_BY_IDS_THROWS_WHEN_NONE_RESOLVE, async () => {
      mockCarsRepository.findByIds.mockResolvedValue([]);

      await expect(service.getCarsByIds(TEST_CAR_IDS.MISSING)).rejects.toThrow(
        BusinessException,
      );
      try {
        await service.getCarsByIds(TEST_CAR_IDS.MISSING);
      } catch (err) {
        const res = (err as BusinessException).getResponse() as {
          error: {
            code: string;
            details?: Record<string, { id: string; reason: string }[] | undefined>;
          };
        };
        expect(res.error.code).toBe(CAR_ERRORS.BATCH_NO_CARS_RESOLVED.code);
        expect(res.error.details?.[GET_BY_IDS_RESPONSE_KEYS.UNFOUND]).toEqual([
          { id: TEST_CAR_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
        ]);
      }
    });
  });
});
