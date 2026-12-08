import { BaseRepository } from '@infrastructure/repository/base.repository';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { EncryptableValue } from '@types&interfaces/encryption.types';
import { Nullable } from '@types&interfaces/base-repository.types';
import { Prisma, Cars } from '@generatedClient';
import { CAR_FIELDS, CAR_HASHABLE_FIELDS } from '@constants/modules/car.constants';

type CarModel = Cars;
type CarCreateInput = Prisma.CarsCreateInput;
type CarUpdateInput = Prisma.CarsUpdateInput;
type CarUniqueWhere = Prisma.CarsWhereUniqueInput;
type CarFindManyArgs = Prisma.CarsFindManyArgs;
type CarsDelegate = Prisma.CarsDelegate;

export class CarsRepository extends BaseRepository<
  CarModel,
  CarCreateInput,
  CarUpdateInput,
  CarUniqueWhere,
  CarFindManyArgs
> {
  protected readonly hashableFields: string[] = [...CAR_HASHABLE_FIELDS];

  constructor(
    delegate: CarsDelegate,
    encryptionService: EncryptionService,
    hashService: HashService,
  ) {
    super(delegate, encryptionService, hashService);
  }

  // TODO: Refactor this
  override async create(data: CarCreateInput): Promise<CarModel> {
    return super.create(data);
  }
  
// TODO: Refactor this
  override async update(
    where: CarUniqueWhere,
    data: CarUpdateInput,
  ): Promise<CarModel> {
    const withHashKeys = { ...data };
    if (CAR_FIELDS.VEHICLE_NUMBER in data && data.vehicle_number !== undefined) {
      (withHashKeys as Record<string, EncryptableValue>)[CAR_FIELDS.VEHICLE_NUMBER_HASH] = '';
    }
    return super.update(where, withHashKeys);
  }

  findById(id: string): Promise<Nullable<CarModel>> {
    return this.findUnique({ id });
  }

  findByIds(ids: string[]): Promise<CarModel[]> {
    return this.findMany({ where: { id: { in: ids } } });
  }

  findByVehicleNumber(vehicleNumber: string): Promise<Nullable<CarModel>> {
    return this.findUnique({
      vehicle_number_hash: this.hashService.hash(vehicleNumber),
    });
  }
}
