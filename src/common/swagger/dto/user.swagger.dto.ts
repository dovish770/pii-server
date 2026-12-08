import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  type UnfoundRequestReason,
  UNFOUND_REQUEST_REASON_VALUES,
} from '@constants/modules/request-batch.constants';
import { SWAGGER_DTO_PROPERTIES } from '@constants/swagger';

const U = SWAGGER_DTO_PROPERTIES.USER;

export class CreateUserBodyDto {
  @ApiProperty({ description: U.ID })
  id!: string;

  @ApiProperty({ description: U.USER_NAME })
  user_name!: string;

  @ApiProperty({ description: U.PHONE_NUMBER })
  phone_number!: string;
}

export class CreateUserResponseDto {
  @ApiProperty({ description: U.ID })
  id!: string;

  @ApiProperty({ description: U.USER_NAME })
  user_name!: string;

  @ApiProperty({ description: U.PHONE_NUMBER })
  phone_number!: string;
}

export class UpdateUserBodyDto {
  @ApiPropertyOptional({ description: U.USER_NAME })
  user_name?: string;

  @ApiPropertyOptional({ description: U.PHONE_NUMBER })
  phone_number?: string;
}

export class UserGetByIdResponseDto {
  @ApiProperty({ description: U.ID })
  id!: string;

  @ApiProperty({ description: U.USER_NAME })
  user_name!: string;

  @ApiProperty({ description: U.PHONE_NUMBER })
  phone_number!: string;
}

export class NameByIdResponseDto {
  @ApiProperty({ description: U.USER_NAME })
  user_name!: string;
}

export class UserByPhoneResponseDto {
  @ApiProperty({ description: U.ID })
  id!: string;

  @ApiProperty({ description: U.USER_NAME })
  user_name!: string;

  @ApiProperty({ description: U.PHONE_NUMBER })
  phone_number!: string;
}

export class UserIdResponseDto {
  @ApiProperty({ description: U.ID })
  id!: string;
}

export class UpsertUserFailureDto {
  @ApiProperty({ description: U.UPSERT_BULK_FAILED_ID })
  id!: string;

  @ApiProperty({ description: U.UPSERT_BULK_FAILED_ERROR })
  error!: string;
}

export class UpsertUsersBulkResponseDto {
  @ApiProperty({ description: U.UPSERT_BULK_SUCCEEDED })
  succeeded!: number;

  @ApiProperty({ description: U.UPSERT_BULK_FAILED })
  failed!: number;

  @ApiProperty({ type: [UpsertUserFailureDto], description: U.UPSERT_BULK_FAILED_USERS })
  failedUsers!: UpsertUserFailureDto[];
}

export class UnfoundUserEntryDto {
  @ApiProperty({ description: U.GET_BY_IDS_UNFOUND_ID, example: 'missing-user-id' })
  id!: string;

  @ApiProperty({
    description: U.GET_BY_IDS_UNFOUND_REASON,
    enum: UNFOUND_REQUEST_REASON_VALUES,
  })
  reason!: UnfoundRequestReason;
}

export class GetManyUsersByIdsResponseDto {
  @ApiProperty({ type: [UserGetByIdResponseDto], description: U.FOUND })
  found!: UserGetByIdResponseDto[];

  @ApiProperty({ type: [UnfoundUserEntryDto], description: U.UNFOUND })
  unfound!: UnfoundUserEntryDto[];
}
