/// <reference types="jest" />
import { MESSAGES } from '@constants/general.constants';
import {
  CreateEntryRequestSchema,
  UpdateEntryRequestInputSchema,
} from '../dto/entry-request.schema';
import {
  ENTRY_REQUEST_DESCRIBE_NAMES,
  ENTRY_REQUEST_FIELDS,
  ENTRY_REQUEST_SCHEMA_IT_NAMES,
  TEST_ENTRY_REQUEST_IDS,
  TEST_ENTRY_REQUEST_VALUES,
} from '@constants/tests/entryRequestTests.constants';

const requiredOnly = {
  [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.ID1,
  [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER,
  [ENTRY_REQUEST_FIELDS.CONFIRMATION_OWNER_PHONE]:
    TEST_ENTRY_REQUEST_VALUES.CONFIRMATION_OWNER_PHONE,
};

const optionalFields = {
  [ENTRY_REQUEST_FIELDS.RANK]: TEST_ENTRY_REQUEST_VALUES.RANK,
  [ENTRY_REQUEST_FIELDS.VEHICLE_NUMBER]:
    TEST_ENTRY_REQUEST_VALUES.VEHICLE_NUMBER,
  [ENTRY_REQUEST_FIELDS.MILITARY_ID]: TEST_ENTRY_REQUEST_VALUES.MILITARY_ID,
  [ENTRY_REQUEST_FIELDS.ESCORT_MILITARY_ID]:
    TEST_ENTRY_REQUEST_VALUES.ESCORT_MILITARY_ID,
  [ENTRY_REQUEST_FIELDS.ESCORT_PHONE]: TEST_ENTRY_REQUEST_VALUES.ESCORT_PHONE,
};

describe(ENTRY_REQUEST_DESCRIBE_NAMES.CREATE_ENTRY_REQUEST_SCHEMA, () => {
  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_REQUIRED_ONLY, () => {
    const result = CreateEntryRequestSchema.safeParse(requiredOnly);
    expect(result.success).toBe(true);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_ALL_FIELDS, () => {
    const result = CreateEntryRequestSchema.safeParse({
      ...requiredOnly,
      ...optionalFields,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ ...requiredOnly, ...optionalFields });
    }
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_NULL_OPTIONAL, () => {
    const result = CreateEntryRequestSchema.safeParse({
      ...requiredOnly,
      [ENTRY_REQUEST_FIELDS.RANK]: null,
      [ENTRY_REQUEST_FIELDS.VEHICLE_NUMBER]: null,
    });
    expect(result.success).toBe(true);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_MISSING_ID, () => {
    const { id: _id, ...withoutId } = requiredOnly;
    const result = CreateEntryRequestSchema.safeParse(withoutId);
    expect(result.success).toBe(false);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_INVALID_ID, () => {
    const result = CreateEntryRequestSchema.safeParse({
      ...requiredOnly,
      [ENTRY_REQUEST_FIELDS.ID]: TEST_ENTRY_REQUEST_IDS.INVALID,
    });
    expect(result.success).toBe(false);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_MISSING_ID_NUMBER, () => {
    const { id_number: _idNumber, ...withoutIdNumber } = requiredOnly;
    const result = CreateEntryRequestSchema.safeParse(withoutIdNumber);
    expect(result.success).toBe(false);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_MISSING_OWNER_PHONE, () => {
    const { confirmation_owner_phone: _phone, ...rest } = requiredOnly;
    const result = CreateEntryRequestSchema.safeParse(rest);
    expect(result.success).toBe(false);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_NULL_REQUIRED, () => {
    const result = CreateEntryRequestSchema.safeParse({
      ...requiredOnly,
      [ENTRY_REQUEST_FIELDS.ID_NUMBER]: null,
    });
    expect(result.success).toBe(false);
  });
});

describe(ENTRY_REQUEST_DESCRIBE_NAMES.UPDATE_ENTRY_REQUEST_SCHEMA, () => {
  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.REJECTS_EMPTY_PATCH, () => {
    const result = UpdateEntryRequestInputSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === MESSAGES.UPDATE_AT_LEAST_ONE_FIELD,
        ),
      ).toBe(true);
    }
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_SINGLE_FIELD_PATCH, () => {
    const result = UpdateEntryRequestInputSchema.safeParse({
      [ENTRY_REQUEST_FIELDS.ID_NUMBER]: TEST_ENTRY_REQUEST_VALUES.ID_NUMBER_2,
    });
    expect(result.success).toBe(true);
  });

  it(ENTRY_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_NULL_PATCH, () => {
    const result = UpdateEntryRequestInputSchema.safeParse({
      [ENTRY_REQUEST_FIELDS.RANK]: null,
    });
    expect(result.success).toBe(true);
  });
});
