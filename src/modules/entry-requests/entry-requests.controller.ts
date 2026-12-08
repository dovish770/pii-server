import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ZodBody } from '@infrastructure/decorators/zod.decorators';
import { API_PARAM_KEYS } from '@constants/api.constants';
import { ENTRY_REQUEST_ROUTES } from '@constants/modules/entry-request.constants';
import {
  ApiCreateEntryRequest,
  ApiDeleteEntryRequest,
  ApiEntryRequestsController,
  ApiGetAllEntryRequests,
  ApiGetEntryRequestById,
  ApiGetEntryRequestsByIds,
  ApiUpdateEntryRequest,
} from '@swagger/decorators';
import {
  CreateEntryRequestContract,
  DeleteEntryRequestContract,
  GetAllEntryRequestsContract,
  GetEntryRequestByIdContract,
  GetEntryRequestsByIdsContract,
  UpdateEntryRequestContract,
} from './decorators/entry-request.contract';
import { EntryRequestsService } from './entry-requests.service';
import {
  UpdateEntryRequestInputSchema,
  type CreateEntryRequestDto,
  type GetEntryRequestsByIdsResponseDto,
  type UpdateEntryRequestInputDto,
} from './dto/entry-request.schema';

@ApiEntryRequestsController()
@Controller()
export class EntryRequestsController {
  constructor(private readonly entryRequestsService: EntryRequestsService) {}

  @Post(ENTRY_REQUEST_ROUTES.ROOT)
  @CreateEntryRequestContract()
  @ApiCreateEntryRequest()
  createEntryRequest(@Body() body: CreateEntryRequestDto) {
    return this.entryRequestsService.createEntryRequest(body);
  }

  @Get(ENTRY_REQUEST_ROUTES.ROOT)
  @GetAllEntryRequestsContract()
  @ApiGetAllEntryRequests()
  findAllEntryRequests() {
    return this.entryRequestsService.findAll();
  }

  @Get(ENTRY_REQUEST_ROUTES.SINGLE_BY_ID)
  @GetEntryRequestByIdContract()
  @ApiGetEntryRequestById()
  findEntryRequestById(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.entryRequestsService.findById(id);
  }

  @Get(ENTRY_REQUEST_ROUTES.BY_IDS)
  @GetEntryRequestsByIdsContract()
  @ApiGetEntryRequestsByIds()
  getEntryRequestsByIds(
    @Param(API_PARAM_KEYS.IDS) ids: string,
  ): Promise<GetEntryRequestsByIdsResponseDto> {
    return this.entryRequestsService.getEntryRequestsByIds(ids);
  }

  @Patch(ENTRY_REQUEST_ROUTES.BY_ID)
  @UpdateEntryRequestContract()
  @ApiUpdateEntryRequest()
  updateEntryRequest(
    @Param(API_PARAM_KEYS.ID) id: string,
    @ZodBody(UpdateEntryRequestInputSchema) body: UpdateEntryRequestInputDto,
  ) {
    return this.entryRequestsService.updateEntryRequest(id, body);
  }

  @Delete(ENTRY_REQUEST_ROUTES.BY_ID)
  @DeleteEntryRequestContract()
  @ApiDeleteEntryRequest()
  deleteEntryRequest(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.entryRequestsService.deleteEntryRequest(id);
  }
}
