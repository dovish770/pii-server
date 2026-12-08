import { BaseRepository } from '@infrastructure/repository/base.repository';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { Nullable } from '@types&interfaces/base-repository.types';
import { Prisma, CarsRequests } from '@generatedClient';
import { KEY_NAMES } from '@constants/general.constants';

type CarRequestModel = CarsRequests;
type CarRequestCreateInput = Prisma.CarsRequestsCreateInput;
type CarRequestUpdateInput = Prisma.CarsRequestsUpdateInput;
type CarRequestUniqueWhere = Prisma.CarsRequestsWhereUniqueInput;
type CarRequestFindManyArgs = Prisma.CarsRequestsFindManyArgs;
type CarRequestsDelegate = Prisma.CarsRequestsDelegate;

export class CarRequestsRepository extends BaseRepository<
  CarRequestModel,
  CarRequestCreateInput,
  CarRequestUpdateInput,
  CarRequestUniqueWhere,
  CarRequestFindManyArgs
> {
  protected readonly hashableFields: string[] = [];

  constructor(
    delegate: CarRequestsDelegate,
    encryptionService: EncryptionService,
    hashService: HashService,
  ) {
    super(delegate, encryptionService, hashService);
  }

  findById(id: string): Promise<Nullable<CarRequestModel>> {
    return this.findUnique({ id });
  }

  findByIds(
    ids: string[],
    args?: Omit<CarRequestFindManyArgs, typeof KEY_NAMES.WHERE>,
  ): Promise<CarRequestModel[]> {
    return this.findMany({
      ...args,
      where: { id: { in: ids } },
    });
  }
}
