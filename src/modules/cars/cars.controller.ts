import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ZodBody } from '@infrastructure/decorators/zod.decorators';
import { API_PARAM_KEYS } from '@constants/api.constants';
import { CAR_ROUTES } from '@constants/modules/car.constants';
import {
  ApiCarsController,
  ApiCreateCar,
  ApiGetAllCars,
  ApiGetCarById,
  ApiGetCarByVehicleNumber,
  ApiGetCarsByIds,
  ApiUpdateCar,
  ApiDeleteCar,
  ApiUpsertCarsBulk,
} from '@swagger/decorators';
import {
  CreateCarContract,
  GetCarsContract,
  GetCarByVehicleNumberContract,
  GetCarByIdContract,
  UpdateCarContract,
  DeleteCarContract,
  UpsertCarsBulkContract,
  GetCarsByIdsContract,
} from 'src/modules/cars/decorators/car.contract';
import {
  UpdateCarInputSchema,
  type CreateCarInputDto,
  type GetCarsByIdsResponseDto,
  type UpdateCarInputDto,
  type UpsertCarsBulkInputDto,
} from 'src/modules/cars/dto/car.schema';
import { CarsService } from './cars.service';

@ApiCarsController()
@Controller()
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Post(CAR_ROUTES.ROOT)
  @CreateCarContract()
  @ApiCreateCar()
  createCar(@Body() body: CreateCarInputDto) {
    return this.carsService.createCar(body);
  }

  @Get(CAR_ROUTES.ROOT)
  @GetCarsContract()
  @ApiGetAllCars()
  getAllCars() {
    return this.carsService.getAllCars();
  }

  @Post(CAR_ROUTES.UPSERT_BULK)
  @UpsertCarsBulkContract()
  @ApiUpsertCarsBulk()
  upsertCarsBulk(@Body() body: UpsertCarsBulkInputDto) {
    return this.carsService.upsertCarsBulk(body);
  }

  @Get(CAR_ROUTES.BY_VEHICLE_NUMBER)
  @GetCarByVehicleNumberContract()
  @ApiGetCarByVehicleNumber()
  getCarByVehicleNumber(@Param(API_PARAM_KEYS.VEHICLE_NUMBER) vehicleNumber: string) {
    return this.carsService.getCarByVehicleNumber(vehicleNumber);
  }

  @Get(CAR_ROUTES.BY_IDS)
  @GetCarsByIdsContract()
  @ApiGetCarsByIds()
  getCarsByIds(
    @Param(API_PARAM_KEYS.IDS) ids: string,
  ): Promise<GetCarsByIdsResponseDto> {
    return this.carsService.getCarsByIds(ids);
  }

  @Get(CAR_ROUTES.BY_ID)
  @GetCarByIdContract()
  @ApiGetCarById()
  getCarById(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.carsService.getCarById(id);
  }

  @Patch(CAR_ROUTES.BY_ID)
  @UpdateCarContract()
  @ApiUpdateCar()
  updateCar(
    @Param(API_PARAM_KEYS.ID) id: string,
    @ZodBody(UpdateCarInputSchema) body: UpdateCarInputDto,
  ) {
    return this.carsService.updateCar(id, body);
  }

  @Delete(CAR_ROUTES.BY_ID)
  @DeleteCarContract()
  @ApiDeleteCar()
  deleteCar(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.carsService.deleteCar(id);
  }
}
