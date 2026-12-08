import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  type UnfoundRequestReason,
  UNFOUND_REQUEST_REASON_VALUES,
} from '@constants/modules/request-batch.constants';
import { SWAGGER_DTO_PROPERTIES } from '@constants/swagger';

const E = SWAGGER_DTO_PROPERTIES.ENTRY_REQUEST;
const D = SWAGGER_DTO_PROPERTIES.ENTRY_REQUEST_DETAILS;

export class EntryRequestDetailsDto {
  @ApiProperty({ description: D.ID_NUMBER })
  id_number!: string;

  @ApiProperty({ description: D.CONFIRMATION_OWNER_PHONE })
  confirmation_owner_phone!: string;

  @ApiPropertyOptional({ description: D.RANK, nullable: true })
  rank?: string | null;

  @ApiPropertyOptional({ description: D.VEHICLE_NUMBER, nullable: true })
  vehicle_number?: string | null;

  @ApiPropertyOptional({ description: D.MILITARY_ID, nullable: true })
  military_id?: string | null;

  @ApiPropertyOptional({ description: D.ESCORT_MILITARY_ID, nullable: true })
  escort_military_id?: string | null;

  @ApiPropertyOptional({ description: D.ESCORT_PHONE, nullable: true })
  escort_phone?: string | null;
}

export class CreateEntryRequestBodyDto extends EntryRequestDetailsDto {
  @ApiProperty({ description: E.ID })
  id!: string;
}

export class CreateEntryRequestResponseDto extends CreateEntryRequestBodyDto {}

export class EntryRequestListItemDto extends CreateEntryRequestBodyDto {}

export class UpdateEntryRequestBodyDto extends PartialType(
  EntryRequestDetailsDto,
) {}

export class UnfoundEntryRequestEntryDto {
  @ApiProperty({ description: E.GET_BY_IDS_UNFOUND_ID, example: 'not-a-uuid' })
  id!: string;

  @ApiProperty({
    description: E.GET_BY_IDS_UNFOUND_REASON,
    enum: UNFOUND_REQUEST_REASON_VALUES,
  })
  reason!: UnfoundRequestReason;
}

export class GetManyEntryRequestsByIdsResponseDto {
  @ApiProperty({ type: [EntryRequestListItemDto], description: E.FOUND })
  found!: EntryRequestListItemDto[];

  @ApiProperty({ type: [UnfoundEntryRequestEntryDto], description: E.UNFOUND })
  unfound!: UnfoundEntryRequestEntryDto[];
}
