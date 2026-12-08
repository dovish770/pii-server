import { BaseRepository } from '@infrastructure/repository/base.repository';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { Nullable } from '@types&interfaces/base-repository.types';
import { Prisma, EntryConfirmationRequest } from '@generatedClient';
import { KEY_NAMES } from '@constants/general.constants';

type EntryRequestModel = EntryConfirmationRequest;
type EntryRequestCreateInput = Prisma.EntryConfirmationRequestCreateInput;
type EntryRequestUpdateInput = Prisma.EntryConfirmationRequestUpdateInput;
type EntryRequestUniqueWhere = Prisma.EntryConfirmationRequestWhereUniqueInput;
type EntryRequestFindManyArgs = Prisma.EntryConfirmationRequestFindManyArgs;
type EntryRequestsDelegate = Prisma.EntryConfirmationRequestDelegate;

export class EntryRequestsRepository extends BaseRepository<
  EntryRequestModel,
  EntryRequestCreateInput,
  EntryRequestUpdateInput,
  EntryRequestUniqueWhere,
  EntryRequestFindManyArgs
> {
  protected readonly hashableFields: string[] = [];

  constructor(
    delegate: EntryRequestsDelegate,
    encryptionService: EncryptionService,
    hashService: HashService,
  ) {
    super(delegate, encryptionService, hashService);
  }

  findById(id: string): Promise<Nullable<EntryRequestModel>> {
    return this.findUnique({ id });
  }

  findByIds(
    ids: string[],
    args?: Omit<EntryRequestFindManyArgs, typeof KEY_NAMES.WHERE>,
  ): Promise<EntryRequestModel[]> {
    return this.findMany({
      ...args,
      where: { id: { in: ids } },
    });
  }
}
