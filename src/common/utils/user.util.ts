import { Nullable } from '@types&interfaces/base-repository.types';
import {
  PHONE_NUMBER_REGEX,
  USER_NAME_MIN_WORDS_TO_SPLIT,
  USER_NAME_WORD_SEPARATOR,
  USER_SEARCH_KEY_MAX_NAME_WORDS,
} from '@constants/modules/user.constants';

export interface UserNameParts {
  firstName: string;
  lastName: string;
}

/**
 * Splits a full user name into first and last name: the last word is the last name and
 * every word before it (joined by a single space) is the first name. Surrounding and
 * repeated whitespace is ignored, so "  Moshe   Chaim  Cohen " → { "Moshe Chaim", "Cohen" }.
 * A name with fewer than two words is not split and yields null.
 */
export const splitUserName = (userName: string): Nullable<UserNameParts> => {
  const words = userName.trim().split(USER_NAME_WORD_SEPARATOR).filter(Boolean);
  if (words.length < USER_NAME_MIN_WORDS_TO_SPLIT) {
    return null;
  }
  const lastName = words.pop() as string;
  return { firstName: words.join(' '), lastName };
};

/** True when the (trimmed) value looks like a phone number; see `PHONE_NUMBER_REGEX`. */
export const isPhoneNumber = (value: string): boolean => PHONE_NUMBER_REGEX.test(value.trim());

/**
 * Words of a name search key, compared against first/last name hashes. Only the last
 * `USER_SEARCH_KEY_MAX_NAME_WORDS` words are kept: callers send "first last", and anything
 * before that is ignored. "  Moshe Chaim  Cohen " → ["Chaim", "Cohen"].
 */
export const getNameSearchWords = (value: string): string[] =>
  value
    .trim()
    .split(USER_NAME_WORD_SEPARATOR)
    .filter(Boolean)
    .slice(-USER_SEARCH_KEY_MAX_NAME_WORDS);
