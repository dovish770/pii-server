import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  type UnfoundRequestReason,
  UNFOUND_REQUEST_REASON_VALUES,
} from '@constants/modules/request-batch.constants';
import { SWAGGER_DTO_PROPERTIES } from '@constants/swagger';

const C = SWAGGER_DTO_PROPERTIES.CAR_REQUEST;
const D = SWAGGER_DTO_PROPERTIES.CAR_REQUEST_DETAILS;

export class CarRequestDetailsDto {
  @ApiPropertyOptional({ description: D.PLATE_NUMBER, nullable: true })
  plate_number?: string | null;

  @ApiPropertyOptional({ description: D.OPERATOR_NAME, nullable: true })
  operator_name?: string | null;

  @ApiPropertyOptional({ description: D.OPERATOR_PHONE, nullable: true })
  operator_phone?: string | null;

  @ApiPropertyOptional({ description: D.AUTHORIZER_NAME, nullable: true })
  authorizer_name?: string | null;

  @ApiPropertyOptional({ description: D.AUTHORIZER_PHONE, nullable: true })
  authorizer_phone?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_NAME, nullable: true })
  counterparty_name?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_PHONE, nullable: true })
  counterparty_phone?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_PLATE_NUMBER, nullable: true })
  counterparty_plate_number?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_POLICY_NUMBER, nullable: true })
  counterparty_policy_number?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_NATIONAL_ID, nullable: true })
  counterparty_national_id?: string | null;

  @ApiPropertyOptional({ description: D.COUNTERPARTY_LICENSE_NUMBER, nullable: true })
  counterparty_license_number?: string | null;
}

export class CreateCarRequestBodyDto extends CarRequestDetailsDto {
  @ApiProperty({ description: C.ID })
  id!: string;
}

export class CreateCarRequestResponseDto extends CreateCarRequestBodyDto {}

export class CarRequestListItemDto extends CreateCarRequestBodyDto {}

export class UpdateCarRequestBodyDto extends PartialType(CarRequestDetailsDto) {}

export class UpsertCarRequestFailureDto {
  @ApiProperty({ description: C.UPSERT_BULK_FAILED_ID })
  id!: string;

  @ApiProperty({ description: C.UPSERT_BULK_FAILED_ERROR })
  error!: string;
}

export class UpsertCarRequestsBulkResponseDto {
  @ApiProperty({ description: C.UPSERT_BULK_SUCCEEDED })
  succeeded!: number;

  @ApiProperty({ description: C.UPSERT_BULK_FAILED })
  failed!: number;

  @ApiProperty({
    type: [UpsertCarRequestFailureDto],
    description: C.UPSERT_BULK_FAILED_CAR_REQUESTS,
  })
  failedCarRequests!: UpsertCarRequestFailureDto[];
}

export class UnfoundCarRequestEntryDto {
  @ApiProperty({ description: C.GET_BY_IDS_UNFOUND_ID, example: 'not-a-uuid' })
  id!: string;

  @ApiProperty({
    description: C.GET_BY_IDS_UNFOUND_REASON,
    enum: UNFOUND_REQUEST_REASON_VALUES,
  })
  reason!: UnfoundRequestReason;
}

export class GetManyCarRequestsByIdsResponseDto {
  @ApiProperty({ type: [CarRequestListItemDto], description: C.FOUND })
  found!: CarRequestListItemDto[];

  @ApiProperty({ type: [UnfoundCarRequestEntryDto], description: C.UNFOUND })
  unfound!: UnfoundCarRequestEntryDto[];
}
