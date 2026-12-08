import { Injectable } from '@nestjs/common';
import { BusinessException } from '@infrastructure/exceptions/business-exception.class';
import type {
  CreateUserInputDto,
  CreateUserResponseDto,
  UserGetByIdResponseDto,
  NameByIdResponseDto,
  UserIdOnlyResponseDto,
  UserByPhoneResponseDto,
  UserCoreDto,
  UserListResponseDto,
  UpdateUserInputDto,
  UpsertUsersBulkInputDto,
  UpsertUsersBulkResponseDto,
  UpsertUserFailureDto,
  GetUsersByIdsResponseDto,
  GetManyUsersByIdsResponseDto,
  UnfoundUserEntryDto,
  UserIdsByKeyResponseDto,
} from 'src/modules/users/dto/user.schema';
import { UserIdParamSchema } from 'src/modules/users/dto/user.schema';
import { UsersRepository } from './repository/users.repository';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { extractErrorMessage } from '@utils/errors.util';
import { getNameSearchWords, isPhoneNumber } from '@utils/user.util';
import {
  USER_EVENTS,
  USER_ERRORS,
  USER_FIELDS,
  USER_SEARCH_KEY_MAX_NAME_WORDS,
  USER_UPSERT_BULK_RESPONSE_KEYS,
} from '@constants/modules/user.constants';
import {
  GET_BY_IDS_RESPONSE_KEYS,
  REQUEST_IDS_SEPARATOR,
  UNFOUND_REQUEST_REASON,
} from '@constants/modules/request-batch.constants';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) { }

  async createUser(input: CreateUserInputDto): Promise<CreateUserResponseDto> {
    const user = await this.usersRepository.create({
      ...input,
      user_name_hash: '',
      phone_number_hash: '',
    });
    AppLogger.event(USER_EVENTS.USER_CREATED, {
      userId: user.id,
    });
    return this.toCreateUserResponse(user);
  }

  async getUserById(userId: string): Promise<UserGetByIdResponseDto> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new BusinessException(USER_ERRORS.USER_NOT_FOUND);
    }
    AppLogger.event(USER_EVENTS.USER_GET_BY_ID, {
      userId: user.id,
    });
    return this.toCreateUserResponse(user);
  }

  async findAll(): Promise<UserListResponseDto> {
    const users = await this.usersRepository.findAll();
    AppLogger.event(USER_EVENTS.USER_LIST_FETCHED, { count: users.length });
    return users.map((u) => this.toCreateUserResponse(u));
  }

  /**
   * Upserts each item by id (update if found, else create). Sequential and non-transactional:
   * one bad item must not block the rest of the batch, so a per-item failure is caught and
   * reported in `failedUsers[]` rather than aborting the whole call. Successful items are not
   * echoed back individually — only their count.
   */
  async upsertUsersBulk(
    input: UpsertUsersBulkInputDto,
  ): Promise<UpsertUsersBulkResponseDto> {
    let succeeded = 0;
    const failedUsers: UpsertUserFailureDto[] = [];
    for (const item of input) {
      try {
        const existing = await this.usersRepository.findById(item[USER_FIELDS.ID]);
        if (existing) {
          await this.usersRepository.update(
            { id: item[USER_FIELDS.ID] },
            {
              [USER_FIELDS.USER_NAME]: item[USER_FIELDS.USER_NAME],
              [USER_FIELDS.PHONE_NUMBER]: item[USER_FIELDS.PHONE_NUMBER],
            },
          );
        } else {
          await this.usersRepository.create({
            ...item,
            user_name_hash: '',
            phone_number_hash: '',
          });
        }
        succeeded += 1;
      } catch (error: unknown) {
        failedUsers.push({ id: item[USER_FIELDS.ID], error: extractErrorMessage(error) });
      }
    }
    AppLogger.event(USER_EVENTS.USERS_UPSERTED, {
      succeeded,
      failed: failedUsers.length,
    });
    return {
      [USER_UPSERT_BULK_RESPONSE_KEYS.SUCCEEDED]: succeeded,
      [USER_UPSERT_BULK_RESPONSE_KEYS.FAILED]: failedUsers.length,
      [USER_UPSERT_BULK_RESPONSE_KEYS.FAILED_USERS]: failedUsers,
    };
  }

  /**
   * Comma-separated ids. Returns a plain array when every token resolves, a partial
   * `{ found, unfound }` when some do, and throws 404 when none do.
   */
  async getUsersByIds(idsParam: string): Promise<GetUsersByIdsResponseDto> {
    const tokens = this.parseIdsParam(idsParam);
    if (tokens.length === 0) {
      return [];
    }

    const unfound: UnfoundUserEntryDto[] = [];
    const validInOrder: string[] = [];

    for (const id of tokens) {
      if (!UserIdParamSchema.safeParse(id).success) {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.INVALID_ID });
      } else {
        validInOrder.push(id);
      }
    }

    const uniqueValidIds = [...new Set(validInOrder)];
    const users =
      uniqueValidIds.length === 0
        ? []
        : await this.usersRepository.findByIds(uniqueValidIds);
    const byId = new Map(users.map((user) => [user.id, user] as const));

    const found: UserGetByIdResponseDto[] = [];
    for (const id of validInOrder) {
      const user = byId.get(id);
      if (user) {
        found.push(this.toCreateUserResponse(user));
      } else {
        unfound.push({ id, reason: UNFOUND_REQUEST_REASON.NOT_FOUND });
      }
    }

    if (found.length === 0) {
      throw new BusinessException({
        ...USER_ERRORS.BATCH_NO_USERS_RESOLVED,
        details: {
          [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
        },
      });
    }

    AppLogger.event(USER_EVENTS.USERS_FETCHED_BY_IDS, {
      count: found.length,
      userIds: found.map((user) => user.id),
    });

    if (unfound.length === 0) {
      return found;
    }

    const partial: GetManyUsersByIdsResponseDto = {
      [GET_BY_IDS_RESPONSE_KEYS.FOUND]: found,
      [GET_BY_IDS_RESPONSE_KEYS.UNFOUND]: unfound,
    };
    return partial;
  }

  async updateUser(id: string, input: UpdateUserInputDto): Promise<CreateUserResponseDto> {
    const existing = await this.usersRepository.findById(id);
    if (!existing) {
      throw new BusinessException(USER_ERRORS.USER_NOT_FOUND);
    }
    const data: { user_name?: string; phone_number?: string } = {};
    if (input[USER_FIELDS.USER_NAME] !== undefined) {
      data[USER_FIELDS.USER_NAME] = input[USER_FIELDS.USER_NAME];
    }
    if (input[USER_FIELDS.PHONE_NUMBER] !== undefined) {
      data[USER_FIELDS.PHONE_NUMBER] = input[USER_FIELDS.PHONE_NUMBER];
    }
    const updated = await this.usersRepository.update({ id }, data);
    AppLogger.event(USER_EVENTS.USER_UPDATED, { userId: id });
    return this.toCreateUserResponse(updated);
  }

  async deleteUser(id: string): Promise<CreateUserResponseDto> {
    const existing = await this.usersRepository.findById(id);
    if (!existing) {
      throw new BusinessException(USER_ERRORS.USER_NOT_FOUND);
    }
    const removed = await this.usersRepository.delete({ id });
    AppLogger.event(USER_EVENTS.USER_DELETED, { userId: id });
    return this.toCreateUserResponse(removed);
  }

  async getNameById(userId: string): Promise<NameByIdResponseDto> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new BusinessException(USER_ERRORS.USER_NOT_FOUND);
    }
    AppLogger.event(USER_EVENTS.USER_GET_NAME_BY_ID, {
      userId: user.id,
    });
    return { user_name: user.user_name };
  }

  async getUserIdByUsername(userName: string): Promise<UserIdOnlyResponseDto> {
    const user = await this.usersRepository.findByUserName(userName);
    if (!user) {
      throw new BusinessException(USER_ERRORS.USER_NOT_FOUND);
    }
    AppLogger.event(USER_EVENTS.USER_ID_LOOKUP, {
      userId: user.id,
    });
    return { id: user.id };
  }

  async findByPhone(phoneNumber: string): Promise<UserByPhoneResponseDto> {
    const user = await this.usersRepository.findByPhoneNumber(phoneNumber);
    if (!user) {
      return false;
    }
    AppLogger.event(USER_EVENTS.USER_PHONE_LOOKUP, {
      userId: user.id,
    });
    return this.toCreateUserResponse(user);
  }

  /**
   * Ids of users matching a free-text key. A phone-number key is matched only against
   * `phone_number_hash`. Any other key is a name (see `findIdsByName`). No match is a
   * normal outcome and returns an empty array.
   */
  async getUserIdsByKey(value: string): Promise<UserIdsByKeyResponseDto> {
    const key = value.trim();
    const isPhone = isPhoneNumber(key);
    const ids = isPhone
      ? await this.usersRepository.findIdsByPhoneNumber(key)
      : await this.findIdsByName(key);
    AppLogger.event(USER_EVENTS.USER_IDS_FETCHED_BY_VALUE, {
      isPhone,
      count: ids.length,
    });
    return ids;
  }

  /**
   * Name search on the last two words of the key (`getNameSearchWords`).
   * Two words: exact matches first (first+last in either order, both words as the first
   * name, or the whole key as the user name). Only when there are none, falls back to every
   * user whose first or last name equals one of the words.
   * One word: matched against first name, last name and the whole user name.
   */
  private async findIdsByName(key: string): Promise<string[]> {
    const words = getNameSearchWords(key);
    if (words.length === USER_SEARCH_KEY_MAX_NAME_WORDS) {
      const [firstWord, secondWord] = words;
      const exactIds = await this.usersRepository.findIdsByExactName(firstWord, secondWord, key);
      if (exactIds.length) {
        return exactIds;
      }
    }
    return this.usersRepository.findIdsByName(words, key);
  }

  private parseIdsParam(idsParam: string): string[] {
    return idsParam
      .split(REQUEST_IDS_SEPARATOR)
      .map((id) => id.trim())
      .filter((id) => id.length);
  }

  private toCreateUserResponse(user: UserCoreDto): CreateUserResponseDto {
    return {
      id: user.id,
      user_name: user.user_name,
      phone_number: user.phone_number,
    };
  }
}
