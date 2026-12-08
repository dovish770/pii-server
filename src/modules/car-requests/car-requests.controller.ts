import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ZodBody } from '@infrastructure/decorators/zod.decorators';
import { API_PARAM_KEYS } from '@constants/api.constants';
import { CAR_REQUEST_ROUTES } from '@constants/modules/car-request.constants';
import {
  ApiCarRequestsController,
  ApiCreateCarRequest,
  ApiDeleteCarRequest,
  ApiGetAllCarRequests,
  ApiGetCarRequestById,
  ApiGetCarRequestsByIds,
  ApiUpdateCarRequest,
  ApiUpsertCarRequestsBulk,
} from '@swagger/decorators';
import {
  CreateCarRequestContract,
  DeleteCarRequestContract,
  GetAllCarRequestsContract,
  GetCarRequestByIdContract,
  GetCarRequestsByIdsContract,
  UpdateCarRequestContract,
  UpsertCarRequestsBulkContract,
} from './decorators/car-request.contract';
import { CarRequestsService } from './car-requests.service';
import {
  UpdateCarRequestInputSchema,
  type CreateCarRequestDto,
  type GetCarRequestsByIdsResponseDto,
  type UpdateCarRequestInputDto,
  type UpsertCarRequestsBulkInputDto,
} from './dto/car-request.schema';

@ApiCarRequestsController()
@Controller()
export class CarRequestsController {
  constructor(private readonly carRequestsService: CarRequestsService) {}

  @Post(CAR_REQUEST_ROUTES.ROOT)
  @CreateCarRequestContract()
  @ApiCreateCarRequest()
  createCarRequest(@Body() body: CreateCarRequestDto) {
    return this.carRequestsService.createCarRequest(body);
  }

  @Post(CAR_REQUEST_ROUTES.UPSERT_BULK)
  @UpsertCarRequestsBulkContract()
  @ApiUpsertCarRequestsBulk()
  upsertCarRequestsBulk(@Body() body: UpsertCarRequestsBulkInputDto) {
    return this.carRequestsService.upsertCarRequestsBulk(body);
  }

  @Get(CAR_REQUEST_ROUTES.ROOT)
  @GetAllCarRequestsContract()
  @ApiGetAllCarRequests()
  findAllCarRequests() {
    return this.carRequestsService.findAll();
  }

  @Get(CAR_REQUEST_ROUTES.SINGLE_BY_ID)
  @GetCarRequestByIdContract()
  @ApiGetCarRequestById()
  findCarRequestById(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.carRequestsService.findById(id);
  }

  @Get(CAR_REQUEST_ROUTES.BY_IDS)
  @GetCarRequestsByIdsContract()
  @ApiGetCarRequestsByIds()
  getCarRequestsByIds(
    @Param(API_PARAM_KEYS.IDS) ids: string,
  ): Promise<GetCarRequestsByIdsResponseDto> {
    return this.carRequestsService.getCarRequestsByIds(ids);
  }

  @Patch(CAR_REQUEST_ROUTES.BY_ID)
  @UpdateCarRequestContract()
  @ApiUpdateCarRequest()
  updateCarRequest(
    @Param(API_PARAM_KEYS.ID) id: string,
    @ZodBody(UpdateCarRequestInputSchema) body: UpdateCarRequestInputDto,
  ) {
    return this.carRequestsService.updateCarRequest(id, body);
  }

  @Delete(CAR_REQUEST_ROUTES.BY_ID)
  @DeleteCarRequestContract()
  @ApiDeleteCarRequest()
  deleteCarRequest(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.carRequestsService.deleteCarRequest(id);
  }
}
