import { BaseRepositoryInterface, BasePrismaDelegate, Nullable } from '@types&interfaces/base-repository.types';
import { EncryptableValue } from '@types&interfaces/encryption.types';
import { EncryptionService } from '@infrastructure/encryption/encryption.service';
import { HashService } from '@infrastructure/hash/hash.service';
import { HASH_FIELD_SUFFIX } from '@constants/encryption.constants';
import { handlePrismaError } from '@utils/errors.util';

export abstract class BaseRepository<
    TModel extends Record<string, EncryptableValue>,
    TCreateInput extends Record<string, EncryptableValue>,
    TUpdateInput extends Record<string, EncryptableValue>,
    TUniqueWhere,
    TFindManyArgs,
> implements
    BaseRepositoryInterface<
        TModel,
        TCreateInput,
        TUpdateInput,
        TUniqueWhere,
        TFindManyArgs
    > {
    protected abstract hashableFields: string[];

    protected constructor(
        protected readonly delegate: BasePrismaDelegate<
            TModel,
            TCreateInput,
            TUpdateInput,
            TUniqueWhere,
            TFindManyArgs
        >,
        protected readonly encryptionService: EncryptionService,
        protected readonly hashService: HashService,
    ) { }

    async create(data: TCreateInput): Promise<TModel> {
        const encryptedData = this.hashAndEncryptObject(data);

        try {
            const createdEntity = await this.delegate.create({
                data: encryptedData,
            });
            return this.decryptObject(createdEntity);
        } catch (error: unknown) {
            handlePrismaError(error);
        }
    }

    async update(where: TUniqueWhere, data: TUpdateInput): Promise<TModel> {
        const dataWithHashes = this.hashableFields.length ? this.applyHashing({ ...data }) : data;
        const encryptedData = this.encryptObject(dataWithHashes);

        try {
            const updatedEntity = await this.delegate.update({
                where,
                data: encryptedData,
            });
            return this.decryptObject(updatedEntity);
        } catch (error: unknown) {
            handlePrismaError(error);
        }
    }

    async findUnique(where: TUniqueWhere): Promise<Nullable<TModel>> {
        try {
            const foundEntity = await this.delegate.findUnique({
                where,
            });

            if (foundEntity === null) {
                return null;
            }
            return this.decryptObject(foundEntity);
        } catch (error: unknown) {
            handlePrismaError(error);
        }
    }

    async findMany(args?: TFindManyArgs): Promise<TModel[]> {
        try {
            const foundEntities = await this.delegate.findMany(args);
            return this.decryptArray(foundEntities);
        } catch (error: unknown) {
            handlePrismaError(error);
        }
    }

    async delete(where: TUniqueWhere): Promise<TModel> {
        try {
            const deletedEntity = await this.delegate.delete({
                where,
            });
            return this.decryptObject(deletedEntity);
        } catch (error: unknown) {
            handlePrismaError(error);
        }
    }

    private encryptObject<T extends Record<string, EncryptableValue>>(
        data: T,
    ): T {
        return this.encryptionService.encryptObject(data);
    }

    private applyHashing<T extends Record<string, EncryptableValue>>(
        data: T
    ): T {
        for (const field of this.hashableFields as (keyof T)[]) {
            const value = data[field];

            if (typeof value !== 'string') continue;

            const hashFieldName = `${String(field)}${HASH_FIELD_SUFFIX}` as keyof T;

            if (hashFieldName in data) {
                data[hashFieldName] = this.hashService.hash(value) as T[keyof T];
            }
        }
        return data;
    }

    private decryptObject<T extends Record<string, EncryptableValue>>(
        data: T,
    ): T {
        return this.encryptionService.decryptObject(data);
    }

    private decryptArray<T extends Record<string, EncryptableValue>>(
        data: T[],
    ): T[] {
        return data.map((item) => this.decryptObject(item));
    }

    protected hashAndEncryptObject<T extends Record<string, EncryptableValue>>(
        data: T,
    ): T {
        const dataWithHashes = this.hashableFields.length ? this.applyHashing({ ...data }) : data;
        return this.encryptObject(dataWithHashes);
    }
}