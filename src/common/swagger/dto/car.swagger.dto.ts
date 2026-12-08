import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  type UnfoundRequestReason,
  UNFOUND_REQUEST_REASON_VALUES,
} from '@constants/modules/request-batch.constants';
import { SWAGGER_DTO_PROPERTIES } from '@constants/swagger';

export class CarResponseDto {
  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.ID })
  id!: string;

  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.VEHICLE_NUMBER })
  vehicle_number!: string;
}

export class CreateCarBodyDto {
  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.ID })
  id!: string;

  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.VEHICLE_NUMBER })
  vehicle_number!: string;
}

export class CreateCarResponseDto extends CarResponseDto {}

export class UpdateCarBodyDto {
  @ApiPropertyOptional({ description: SWAGGER_DTO_PROPERTIES.CAR.VEHICLE_NUMBER })
  vehicle_number?: string;
}

export class UpsertCarFailureDto {
  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.UPSERT_BULK_FAILED_ID })
  id!: string;

  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.UPSERT_BULK_FAILED_ERROR })
  error!: string;
}

export class UpsertCarsBulkResponseDto {
  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.UPSERT_BULK_SUCCEEDED })
  succeeded!: number;

  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.UPSERT_BULK_FAILED })
  failed!: number;

  @ApiProperty({
    type: [UpsertCarFailureDto],
    description: SWAGGER_DTO_PROPERTIES.CAR.UPSERT_BULK_FAILED_CARS,
  })
  failedCars!: UpsertCarFailureDto[];
}

export class UnfoundCarEntryDto {
  @ApiProperty({ description: SWAGGER_DTO_PROPERTIES.CAR.GET_BY_IDS_UNFOUND_ID, example: 'missing-car-id' })
  id!: string;

  @ApiProperty({
    description: SWAGGER_DTO_PROPERTIES.CAR.GET_BY_IDS_UNFOUND_REASON,
    enum: UNFOUND_REQUEST_REASON_VALUES,
  })
  reason!: UnfoundRequestReason;
}

export class GetManyCarsByIdsResponseDto {
  @ApiProperty({ type: [CarResponseDto], description: SWAGGER_DTO_PROPERTIES.CAR.FOUND })
  found!: CarResponseDto[];

  @ApiProperty({ type: [UnfoundCarEntryDto], description: SWAGGER_DTO_PROPERTIES.CAR.UNFOUND })
  unfound!: UnfoundCarEntryDto[];
}
