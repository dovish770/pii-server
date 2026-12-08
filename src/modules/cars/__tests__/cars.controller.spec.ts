/// <reference types="jest" />
import { Test, TestingModule } from '@nestjs/testing';
import { CarsController } from '../cars.controller';
import { CarsService } from '../cars.service';
import {
  TEST_CAR_IDS,
  TEST_VEHICLE_NUMBERS,
  CAR_FIELDS,
  CAR_DESCRIBE_NAMES,
  CAR_CONTROLLER_IT_NAMES,
} from '@constants/tests/carTests.constants';
import { CAR_UPSERT_BULK_RESPONSE_KEYS } from '@constants/modules/car.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';

const mockCarsService = {
  createCar: jest.fn(),
  getAllCars: jest.fn(),
  getCarById: jest.fn(),
  getCarByVehicleNumber: jest.fn(),
  updateCar: jest.fn(),
  deleteCar: jest.fn(),
  upsertCarsBulk: jest.fn(),
  getCarsByIds: jest.fn(),
};

describe(CAR_DESCRIBE_NAMES.CAR_CONTROLLER, () => {
  let controller: CarsController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CarsController],
      providers: [{ provide: CarsService, useValue: mockCarsService }],
    }).compile();
    controller = module.get<CarsController>(CarsController);
  });

  it(CAR_CONTROLLER_IT_NAMES.CREATE_CAR_DELEGATES, async () => {
    const body = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };
    const response = { ...body };
    mockCarsService.createCar.mockResolvedValue(response);

    const result = await controller.createCar(body);

    expect(mockCarsService.createCar).toHaveBeenCalledWith(body);
    expect(result).toEqual(response);
  });

  it(CAR_CONTROLLER_IT_NAMES.GET_ALL_CARS_DELEGATES, async () => {
    const cars = [
      {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      },
    ];
    mockCarsService.getAllCars.mockResolvedValue(cars);

    const result = await controller.getAllCars();

    expect(mockCarsService.getAllCars).toHaveBeenCalledWith();
    expect(result).toEqual(cars);
  });

  it(CAR_CONTROLLER_IT_NAMES.GET_CAR_BY_VEHICLE_NUMBER_USES_PARAM, async () => {
    mockCarsService.getCarByVehicleNumber.mockResolvedValue({
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    });
    await controller.getCarByVehicleNumber(TEST_VEHICLE_NUMBERS.V1);
    expect(mockCarsService.getCarByVehicleNumber).toHaveBeenCalledWith(
      TEST_VEHICLE_NUMBERS.V1,
    );
  });

  it(CAR_CONTROLLER_IT_NAMES.GET_CAR_BY_ID_DELEGATES, async () => {
    const car = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };
    mockCarsService.getCarById.mockResolvedValue(car);
    const result = await controller.getCarById(TEST_CAR_IDS.ONE);
    expect(mockCarsService.getCarById).toHaveBeenCalledWith(TEST_CAR_IDS.ONE);
    expect(result).toEqual(car);
  });

  it(CAR_CONTROLLER_IT_NAMES.UPDATE_CAR_DELEGATES, async () => {
    const body = { [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2 };
    const car = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V2,
    };
    mockCarsService.updateCar.mockResolvedValue(car);
    const result = await controller.updateCar(TEST_CAR_IDS.ONE, body);
    expect(mockCarsService.updateCar).toHaveBeenCalledWith(
      TEST_CAR_IDS.ONE,
      body,
    );
    expect(result).toEqual(car);
  });

  it(CAR_CONTROLLER_IT_NAMES.DELETE_CAR_DELEGATES, async () => {
    const car = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };
    mockCarsService.deleteCar.mockResolvedValue(car);
    const result = await controller.deleteCar(TEST_CAR_IDS.ONE);
    expect(mockCarsService.deleteCar).toHaveBeenCalledWith(TEST_CAR_IDS.ONE);
    expect(result).toEqual(car);
  });

  it(CAR_CONTROLLER_IT_NAMES.UPSERT_BULK_DELEGATES, async () => {
    const body = [
      {
        [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
        [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
      },
    ];
    const expected = {
      [CAR_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: 1,
      [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED]: 0,
      [CAR_UPSERT_BULK_RESPONSE_KEYS.FAILED_CARS]: [],
    };
    mockCarsService.upsertCarsBulk.mockResolvedValue(expected);

    const result = await controller.upsertCarsBulk(body);

    expect(mockCarsService.upsertCarsBulk).toHaveBeenCalledWith(body);
    expect(result).toEqual(expected);
  });

  it(CAR_CONTROLLER_IT_NAMES.GET_BY_IDS_USES_PARAM, async () => {
    const car = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };
    mockCarsService.getCarsByIds.mockResolvedValue([car]);

    const result = await controller.getCarsByIds(TEST_CAR_IDS.ONE);

    expect(mockCarsService.getCarsByIds).toHaveBeenCalledWith(TEST_CAR_IDS.ONE);
    expect(Array.isArray(result)).toBe(true);
    expect(result).toEqual([car]);
  });

  it(CAR_CONTROLLER_IT_NAMES.GET_BY_IDS_RETURNS_PARTIAL, async () => {
    const car = {
      [CAR_FIELDS.ID]: TEST_CAR_IDS.ONE,
      [CAR_FIELDS.VEHICLE_NUMBER]: TEST_VEHICLE_NUMBERS.V1,
    };
    const serviceResult = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: [car],
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: [
        { id: TEST_CAR_IDS.MISSING, reason: UNFOUND_REQUEST_REASON.NOT_FOUND },
      ],
    };
    mockCarsService.getCarsByIds.mockResolvedValue(serviceResult);

    const result = await controller.getCarsByIds(
      `${TEST_CAR_IDS.ONE}${REQUEST_IDS_SEPARATOR}${TEST_CAR_IDS.MISSING}`,
    );

    expect(result).toEqual(serviceResult);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.FOUND);
    expect(result).toHaveProperty(GET_BY_IDS_RESPONSE_KEYS.UNFOUND);
  });
});
