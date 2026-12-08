/// <reference types="jest" />
import { getNameSearchWords, isPhoneNumber, splitUserName } from '../user.util';
import {
  DESCRIBE_NAMES,
  GET_NAME_SEARCH_WORDS_IT_NAMES,
  IS_PHONE_NUMBER_IT_NAMES,
  SPLIT_USER_NAME_IT_NAMES,
  TEST_PHONE_NUMBERS,
  TEST_USER_NAMES,
} from '@constants/tests/userTests.constants';

describe(DESCRIBE_NAMES.SPLIT_USER_NAME, () => {
  it(SPLIT_USER_NAME_IT_NAMES.LAST_WORD_IS_LAST_NAME, () => {
    expect(splitUserName(TEST_USER_NAMES.FULL)).toEqual({
      firstName: TEST_USER_NAMES.FULL_FIRST,
      lastName: TEST_USER_NAMES.FULL_LAST,
    });
  });

  it(SPLIT_USER_NAME_IT_NAMES.TWO_WORDS, () => {
    expect(splitUserName(TEST_USER_NAMES.TWO_WORDS)).toEqual({
      firstName: TEST_USER_NAMES.TWO_WORDS_FIRST,
      lastName: TEST_USER_NAMES.TWO_WORDS_LAST,
    });
  });

  it(SPLIT_USER_NAME_IT_NAMES.NORMALIZES_WHITESPACE, () => {
    expect(splitUserName(TEST_USER_NAMES.MESSY_WHITESPACE)).toEqual({
      firstName: TEST_USER_NAMES.FULL_FIRST,
      lastName: TEST_USER_NAMES.FULL_LAST,
    });
  });

  it(SPLIT_USER_NAME_IT_NAMES.SINGLE_WORD_IS_NULL, () => {
    expect(splitUserName(TEST_USER_NAMES.ALICE)).toBeNull();
  });

  it(SPLIT_USER_NAME_IT_NAMES.BLANK_IS_NULL, () => {
    expect(splitUserName(TEST_USER_NAMES.BLANK)).toBeNull();
  });
});

describe(DESCRIBE_NAMES.IS_PHONE_NUMBER, () => {
  it(IS_PHONE_NUMBER_IT_NAMES.ACCEPTS_LOCAL, () => {
    expect(isPhoneNumber(TEST_PHONE_NUMBERS.LOCAL)).toBe(true);
  });

  it(IS_PHONE_NUMBER_IT_NAMES.ACCEPTS_INTERNATIONAL, () => {
    expect(isPhoneNumber(TEST_PHONE_NUMBERS.INTERNATIONAL)).toBe(true);
  });

  it(IS_PHONE_NUMBER_IT_NAMES.IGNORES_SURROUNDING_WHITESPACE, () => {
    expect(isPhoneNumber(TEST_PHONE_NUMBERS.PADDED_LOCAL)).toBe(true);
  });

  it(IS_PHONE_NUMBER_IT_NAMES.REJECTS_NAME, () => {
    expect(isPhoneNumber(TEST_USER_NAMES.TWO_WORDS)).toBe(false);
  });

  it(IS_PHONE_NUMBER_IT_NAMES.REJECTS_NON_DIGITS, () => {
    expect(isPhoneNumber(TEST_PHONE_NUMBERS.WITH_DASHES)).toBe(false);
  });

  it(IS_PHONE_NUMBER_IT_NAMES.REJECTS_TOO_SHORT, () => {
    expect(isPhoneNumber(TEST_PHONE_NUMBERS.TOO_SHORT)).toBe(false);
  });
});

describe(DESCRIBE_NAMES.GET_NAME_SEARCH_WORDS, () => {
  it(GET_NAME_SEARCH_WORDS_IT_NAMES.SINGLE_WORD, () => {
    expect(getNameSearchWords(TEST_USER_NAMES.ALICE)).toEqual([TEST_USER_NAMES.ALICE]);
  });

  it(GET_NAME_SEARCH_WORDS_IT_NAMES.TWO_WORDS, () => {
    expect(getNameSearchWords(TEST_USER_NAMES.TWO_WORDS)).toEqual([
      TEST_USER_NAMES.TWO_WORDS_FIRST,
      TEST_USER_NAMES.TWO_WORDS_LAST,
    ]);
  });

  it(GET_NAME_SEARCH_WORDS_IT_NAMES.KEEPS_LAST_TWO, () => {
    expect(getNameSearchWords(TEST_USER_NAMES.FULL)).toEqual(TEST_USER_NAMES.THREE_WORDS_LAST_TWO);
  });

  it(GET_NAME_SEARCH_WORDS_IT_NAMES.NORMALIZES_WHITESPACE, () => {
    expect(getNameSearchWords(TEST_USER_NAMES.MESSY_WHITESPACE)).toEqual(
      TEST_USER_NAMES.THREE_WORDS_LAST_TWO,
    );
  });
});
