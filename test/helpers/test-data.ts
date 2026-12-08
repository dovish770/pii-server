import type { CreateCarRequestDto } from 'src/modules/car-requests/dto/car-request.schema';
import type { CreateEntryRequestDto } from 'src/modules/entry-requests/dto/entry-request.schema';

type UserPayload = {
  id: string;
  user_name: string;
  phone_number: string;
};

type CarPayload = {
  id: string;
  vehicle_number: string;
};

/** Every column populated, so a create round-trips to an identical response. */
export type CarRequestPayload = Required<CreateCarRequestDto>;

export type EntryRequestPayload = Required<CreateEntryRequestDto>;

export function uniqueSuffix(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function makeUser(suffix = uniqueSuffix()): UserPayload {
  return {
    id: `user_${suffix}`,
    user_name: `user_name_${suffix}`,
    phone_number: uniquePhone(suffix),
  };
}

export function makeCar(suffix = uniqueSuffix()): CarPayload {
  return {
    id: `car_${suffix}`,
    vehicle_number: `vehicle_${suffix}`,
  };
}

export function makeCarRequest(suffix = uniqueSuffix()): CarRequestPayload {
  return {
    id: `car_req_${suffix}`,
    plate_number: `plate_${suffix}`,
    operator_name: `operator_${suffix}`,
    operator_phone: uniquePhone(`operator_${suffix}`),
    authorizer_name: `authorizer_${suffix}`,
    authorizer_phone: uniquePhone(`authorizer_${suffix}`),
    counterparty_name: `counterparty_${suffix}`,
    counterparty_phone: uniquePhone(`counterparty_${suffix}`),
    counterparty_plate_number: `counterparty_plate_${suffix}`,
    counterparty_policy_number: `policy_${suffix}`,
    counterparty_national_id: `counterparty_id_${suffix}`,
    counterparty_license_number: `license_${suffix}`,
  };
}

export function makeEntryRequest(suffix = uniqueSuffix()): EntryRequestPayload {
  return {
    id: `entry_req_${suffix}`,
    id_number: `id_number_${suffix}`,
    confirmation_owner_phone: uniquePhone(`owner_${suffix}`),
    rank: `rank_${suffix}`,
    vehicle_number: `vehicle_${suffix}`,
    military_id: `military_${suffix}`,
    escort_military_id: `escort_military_${suffix}`,
    escort_phone: uniquePhone(`escort_${suffix}`),
  };
}

function uniquePhone(seed: string): string {
  const digits = seed.replace(/\D/g, '').slice(-10).padStart(10, '0');
  return `9725${digits}`;
}
