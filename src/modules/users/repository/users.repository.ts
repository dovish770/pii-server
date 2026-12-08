import { BaseRepository } from '@infrastructure/repository/base.repository';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { EncryptableValue } from '@types&interfaces/encryption.types';
import { Nullable } from '@types&interfaces/base-repository.types';
import { Prisma, Users } from '@generatedClient';
import { USER_FIELDS, USER_HASHABLE_FIELDS } from '@constants/modules/user.constants';
import { splitUserName } from '@utils/user.util';

type UserModel = Users;
type UserCreateInput = Prisma.UsersCreateInput;
type UserUpdateInput = Prisma.UsersUpdateInput;
type UserUniqueWhere = Prisma.UsersWhereUniqueInput;
type UserFindManyArgs = Prisma.UsersFindManyArgs;
type UsersDelegate = Prisma.UsersDelegate;

export type UserNamePartHashes = Pick<
  UserModel,
  typeof USER_FIELDS.FIRST_NAME_HASH | typeof USER_FIELDS.LAST_NAME_HASH
>;

export class UsersRepository extends BaseRepository<
  UserModel,
  UserCreateInput,
  UserUpdateInput,
  UserUniqueWhere,
  UserFindManyArgs
> {
  protected readonly hashableFields: string[] = [...USER_HASHABLE_FIELDS];

  constructor(
    delegate: UsersDelegate,
    encryptionService: EncryptionService,
    hashService: HashService,
  ) {
    super(delegate, encryptionService, hashService);
  }

  override async create(
    data: UserCreateInput,
  ): Promise<UserModel> {
    return super.create({ ...data, ...this.hashUserNameParts(data.user_name) });
  }

  // TODO: Refactor this to use the hashable fields
  override async update(
    where: UserUniqueWhere,
    data: UserUpdateInput,
  ): Promise<UserModel> {
    const withHashKeys = { ...data };
    if (USER_FIELDS.USER_NAME in data && data.user_name !== undefined) {
      (withHashKeys as Record<string, EncryptableValue>)[USER_FIELDS.USER_NAME_HASH] = '';
      if (typeof data.user_name === 'string') {
        Object.assign(withHashKeys, this.hashUserNameParts(data.user_name));
      }
    }
    if (USER_FIELDS.PHONE_NUMBER in data && data.phone_number !== undefined) {
      (withHashKeys as Record<string, EncryptableValue>)[USER_FIELDS.PHONE_NUMBER_HASH] =
        '';
    }
    return super.update(where, withHashKeys);
  }

  /**
   * Hashes the first and last name parts of a full user name (see `splitUserName`).
   * A single-word name is not split, so both hashes are null: the whole name is already
   * searchable through `user_name_hash`.
   */
  hashUserNameParts(userName: string): UserNamePartHashes {
    const parts = splitUserName(userName);
    return {
      [USER_FIELDS.FIRST_NAME_HASH]: parts ? this.hashService.hash(parts.firstName) : null,
      [USER_FIELDS.LAST_NAME_HASH]: parts ? this.hashService.hash(parts.lastName) : null,
    };
  }

  /** Overwrites only the name-part hashes of one user; used by the backfill script. */
  async setUserNamePartHashes(id: string, hashes: UserNamePartHashes): Promise<void> {
    await super.update({ id }, hashes);
  }

  /** One page of users ordered by id, for scripts that walk the whole table. */
  findPage(skip: number, take: number): Promise<UserModel[]> {
    return this.findMany({ orderBy: { id: 'asc' }, skip, take });
  }

  findById(id: string): Promise<Nullable<UserModel>> {
    return this.findUnique({ id });
  }

  findAll(): Promise<UserModel[]> {
    return this.findMany();
  }

  findByIds(ids: string[]): Promise<UserModel[]> {
    return this.findMany({ where: { id: { in: ids } } });
  }

  /**
   * user_name_hash is not unique, so this is a first-match lookup rather than a
   * findUnique: several users may share a user name.
   */
  async findByUserName(userName: string): Promise<Nullable<UserModel>> {
    const [user] = await this.findMany({
      where: { user_name_hash: this.hashService.hash(userName) },
      take: 1,
    });
    return user ?? null;
  }

  findByPhoneNumber(phoneNumber: string): Promise<Nullable<UserModel>> {
    return this.findUnique({
      phone_number_hash: this.hashService.hash(phoneNumber),
    });
  }

  /** Ids of users whose phone number hash matches (at most one: the hash is unique). */
  findIdsByPhoneNumber(phoneNumber: string): Promise<string[]> {
    return this.findIds({
      [USER_FIELDS.PHONE_NUMBER_HASH]: this.hashService.hash(phoneNumber),
    });
  }

  /**
   * Ids of users whose name matches a two-word search exactly, in any of these ways:
   * - first name = `firstWord` and last name = `secondWord`
   * - first name = `secondWord` and last name = `firstWord` (words entered in reverse)
   * - first name = both words ("`firstWord` `secondWord`", a two-word first name)
   * - user name = `fullName` (the whole search key)
   * Hash equality, so matches are exact.
   */
  findIdsByExactName(firstWord: string, secondWord: string, fullName: string): Promise<string[]> {
    const firstHash = this.hashService.hash(firstWord);
    const secondHash = this.hashService.hash(secondWord);
    return this.findIds({
      OR: [
        {
          [USER_FIELDS.FIRST_NAME_HASH]: firstHash,
          [USER_FIELDS.LAST_NAME_HASH]: secondHash,
        },
        {
          [USER_FIELDS.FIRST_NAME_HASH]: secondHash,
          [USER_FIELDS.LAST_NAME_HASH]: firstHash,
        },
        { [USER_FIELDS.FIRST_NAME_HASH]: this.hashService.hash(`${firstWord} ${secondWord}`) },
        { [USER_FIELDS.USER_NAME_HASH]: this.hashService.hash(fullName) },
      ],
    });
  }

  /**
   * Ids of users matching a name search: any of `nameWords` equals their first or last
   * name, or `fullName` equals their whole user name. Hash equality, so matches are exact.
   * Used for single-word searches, and as the fallback when a two-word search has no
   * exact match (`findIdsByExactName`).
   */
  findIdsByName(nameWords: string[], fullName: string): Promise<string[]> {
    const wordHashes = [...new Set(nameWords)].map((word) => this.hashService.hash(word));
    return this.findIds({
      OR: [
        { [USER_FIELDS.FIRST_NAME_HASH]: { in: wordHashes } },
        { [USER_FIELDS.LAST_NAME_HASH]: { in: wordHashes } },
        { [USER_FIELDS.USER_NAME_HASH]: this.hashService.hash(fullName) },
      ],
    });
  }

  /** Selects only `id`, so no PII column is read or decrypted for a search. */
  private async findIds(where: Prisma.UsersWhereInput): Promise<string[]> {
    const users = await this.findMany({
      where,
      select: { [USER_FIELDS.ID]: true },
      orderBy: { [USER_FIELDS.ID]: 'asc' },
    });
    return users.map((user) => user.id);
  }
}
