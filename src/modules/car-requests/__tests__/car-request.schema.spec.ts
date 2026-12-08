/// <reference types="jest" />
import { MESSAGES } from '@constants/general.constants';
import {
  CreateCarRequestSchema,
  UpdateCarRequestInputSchema,
  UpsertCarRequestsBulkInputSchema,
} from '../dto/car-request.schema';
import {
  CAR_REQUEST_DESCRIBE_NAMES,
  CAR_REQUEST_FIELDS,
  CAR_REQUEST_SCHEMA_IT_NAMES,
  TEST_CAR_REQUEST_IDS,
  TEST_CAR_REQUEST_VALUES,
} from '@constants/tests/carRequestTests.constants';

const allDetailFields = {
  [CAR_REQUEST_FIELDS.PLATE_NUMBER]: TEST_CAR_REQUEST_VALUES.PLATE_NUMBER,
  [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME,
  [CAR_REQUEST_FIELDS.OPERATOR_PHONE]: TEST_CAR_REQUEST_VALUES.OPERATOR_PHONE,
  [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: TEST_CAR_REQUEST_VALUES.AUTHORIZER_NAME,
  [CAR_REQUEST_FIELDS.AUTHORIZER_PHONE]: TEST_CAR_REQUEST_VALUES.AUTHORIZER_PHONE,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_NAME]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_NAME,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_PHONE]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_PHONE,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_PLATE_NUMBER]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_PLATE_NUMBER,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_POLICY_NUMBER]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_POLICY_NUMBER,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_NATIONAL_ID]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_NATIONAL_ID,
  [CAR_REQUEST_FIELDS.COUNTERPARTY_LICENSE_NUMBER]:
    TEST_CAR_REQUEST_VALUES.COUNTERPARTY_LICENSE_NUMBER,
};

describe(CAR_REQUEST_DESCRIBE_NAMES.CREATE_CAR_REQUEST_SCHEMA, () => {
  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_ID_ONLY, () => {
    const result = CreateCarRequestSchema.safeParse({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
    });
    expect(result.success).toBe(true);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_ALL_DETAIL_FIELDS, () => {
    const result = CreateCarRequestSchema.safeParse({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
      ...allDetailFields,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
        ...allDetailFields,
      });
    }
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_NULL_DETAILS, () => {
    const result = CreateCarRequestSchema.safeParse({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
      [CAR_REQUEST_FIELDS.PLATE_NUMBER]: null,
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: null,
    });
    expect(result.success).toBe(true);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.REJECTS_MISSING_ID, () => {
    const result = CreateCarRequestSchema.safeParse(allDetailFields);
    expect(result.success).toBe(false);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.REJECTS_INVALID_ID, () => {
    const result = CreateCarRequestSchema.safeParse({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.INVALID,
    });
    expect(result.success).toBe(false);
  });
});

describe(CAR_REQUEST_DESCRIBE_NAMES.UPDATE_CAR_REQUEST_SCHEMA, () => {
  it(CAR_REQUEST_SCHEMA_IT_NAMES.REJECTS_EMPTY_PATCH, () => {
    const result = UpdateCarRequestInputSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === MESSAGES.UPDATE_AT_LEAST_ONE_FIELD,
        ),
      ).toBe(true);
    }
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_SINGLE_FIELD_PATCH, () => {
    const result = UpdateCarRequestInputSchema.safeParse({
      [CAR_REQUEST_FIELDS.OPERATOR_NAME]: TEST_CAR_REQUEST_VALUES.OPERATOR_NAME_2,
    });
    expect(result.success).toBe(true);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_NULL_PATCH, () => {
    const result = UpdateCarRequestInputSchema.safeParse({
      [CAR_REQUEST_FIELDS.AUTHORIZER_NAME]: null,
    });
    expect(result.success).toBe(true);
  });
});

describe(CAR_REQUEST_DESCRIBE_NAMES.UPSERT_CAR_REQUESTS_BULK_SCHEMA, () => {
  it(CAR_REQUEST_SCHEMA_IT_NAMES.ACCEPTS_BULK_ITEMS, () => {
    const result = UpsertCarRequestsBulkInputSchema.safeParse([
      { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1, ...allDetailFields },
      { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID2 },
    ]);
    expect(result.success).toBe(true);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.REJECTS_BULK_ITEM_WITH_INVALID_ID, () => {
    const result = UpsertCarRequestsBulkInputSchema.safeParse([
      { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1 },
      { [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.INVALID },
    ]);
    expect(result.success).toBe(false);
  });

  it(CAR_REQUEST_SCHEMA_IT_NAMES.REJECTS_NON_ARRAY_BULK_BODY, () => {
    const result = UpsertCarRequestsBulkInputSchema.safeParse({
      [CAR_REQUEST_FIELDS.ID]: TEST_CAR_REQUEST_IDS.ID1,
    });
    expect(result.success).toBe(false);
  });
});
