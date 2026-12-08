import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ZodBody } from '@infrastructure/decorators/zod.decorators';
import { API_PARAM_KEYS } from '@constants/api.constants';
import { USER_ROUTES } from '@constants/modules/user.constants';
import {
  ApiCreateUser,
  ApiFindUserByPhone,
  ApiDeleteUser,
  ApiGetAllUsers,
  ApiGetUserIdByUsername,
  ApiGetUserById,
  ApiGetNameById,
  ApiGetUsersByIds,
  ApiGetUserIdsByKey,
  ApiUpdateUser,
  ApiUpsertUsersBulk,
  ApiUsersController,
} from '@swagger/decorators';
import {
  CreateUserContract,
  DeleteUserContract,
  GetAllUsersContract,
  GetNameByIdContract,
  GetUserByIdContract,
  GetUserIdByUsernameContract,
  GetUsersByIdsContract,
  GetUserIdsByKeyContract,
  FindByPhoneContract,
  UpdateUserContract,
  UpsertUsersBulkContract,
} from 'src/modules/users/decorators/user.contract';
import {
  UpdateUserInputSchema,
  type UpdateUserInputDto,
  type UpsertUsersBulkInputDto,
  type GetUsersByIdsResponseDto,
  type UserIdsByKeyResponseDto,
} from 'src/modules/users/dto/user.schema';
import { UsersService } from './users.service';

@ApiUsersController()
@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) { }
  

  @Post(USER_ROUTES.ROOT)
  @CreateUserContract()
  @ApiCreateUser()
  createUser(@Body() body: { id: string; user_name: string; phone_number: string }) {
    return this.usersService.createUser(body);
  }

  @Get(USER_ROUTES.ROOT)
  @GetAllUsersContract()
  @ApiGetAllUsers()
  findAllUsers() {
    return this.usersService.findAll();
  }

  @Post(USER_ROUTES.UPSERT_BULK)
  @UpsertUsersBulkContract()
  @ApiUpsertUsersBulk()
  upsertUsersBulk(@Body() body: UpsertUsersBulkInputDto) {
    return this.usersService.upsertUsersBulk(body);
  }

  @Get(USER_ROUTES.BY_IDS)
  @GetUsersByIdsContract()
  @ApiGetUsersByIds()
  getUsersByIds(
    @Param(API_PARAM_KEYS.IDS) ids: string,
  ): Promise<GetUsersByIdsResponseDto> {
    return this.usersService.getUsersByIds(ids);
  }

  @Get(USER_ROUTES.GET_IDS_BY_VALUE)
  @GetUserIdsByKeyContract()
  @ApiGetUserIdsByKey()
  getUserIdsByKey(
    @Param(API_PARAM_KEYS.VALUE) value: string,
  ): Promise<UserIdsByKeyResponseDto> {
    return this.usersService.getUserIdsByKey(value);
  }

  @Get(USER_ROUTES.GET_NAME_BY_ID)
  @GetNameByIdContract()
  @ApiGetNameById()
  getNameById(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.usersService.getNameById(id);
  }

  @Get(USER_ROUTES.GET_BY_ID)
  @GetUserByIdContract()
  @ApiGetUserById()
  getUserById(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.usersService.getUserById(id);
  }

  @Patch(USER_ROUTES.BY_ID)
  @UpdateUserContract()
  @ApiUpdateUser()
  updateUser(
    @Param(API_PARAM_KEYS.ID) id: string,
    @ZodBody(UpdateUserInputSchema) body: UpdateUserInputDto,
  ) {
    return this.usersService.updateUser(id, body);
  }

  @Delete(USER_ROUTES.BY_ID)
  @DeleteUserContract()
  @ApiDeleteUser()
  deleteUser(@Param(API_PARAM_KEYS.ID) id: string) {
    return this.usersService.deleteUser(id);
  }

  @Get(USER_ROUTES.ID_BY_USER_NAME)
  @GetUserIdByUsernameContract()
  @ApiGetUserIdByUsername()
  getUserIdByUsername(@Param(API_PARAM_KEYS.USER_NAME) userName: string) {
    return this.usersService.getUserIdByUsername(userName);
  }

  @Get(USER_ROUTES.GET_BY_PHONE)
  @FindByPhoneContract()
  @ApiFindUserByPhone()
  findByPhone(@Param(API_PARAM_KEYS.PHONE_NUMBER) phoneNumber: string) {
    return this.usersService.findByPhone(phoneNumber);
  }
}
