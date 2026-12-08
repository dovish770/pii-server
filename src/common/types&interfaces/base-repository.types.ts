import { EncryptableValue } from "./encryption.types";

export type Nullable<T> = T | null;

export type SingleOrArray<T> = T | T[];

export type NullableSingleOrArray<T> = Nullable<SingleOrArray<T>>;

export interface BasePrismaDelegate<
  TModel extends Record<string, EncryptableValue>,
  TCreateInput extends Record<string, EncryptableValue>,
  TUpdateInput extends Record<string, EncryptableValue>,
  TUniqueWhere,
  TFindManyArgs,
> {
  create(args: { data: TCreateInput }): Promise<TModel>;

  update(args: { where: TUniqueWhere; data: TUpdateInput }): Promise<TModel>;

  findUnique(args: { where: TUniqueWhere }): Promise<Nullable<TModel>>;

  findMany(args?: TFindManyArgs): Promise<TModel[]>;

  delete(args: { where: TUniqueWhere }): Promise<TModel>;
}

export interface BaseRepositoryInterface<
  TModel extends Record<string, EncryptableValue>,
  TCreateInput extends Record<string, EncryptableValue>,
  TUpdateInput extends Record<string, EncryptableValue>,
  TUniqueWhere,
  TFindManyArgs,
> {
  create(data: TCreateInput): Promise<TModel>;

  update(where: TUniqueWhere, data: TUpdateInput): Promise<TModel>;

  findUnique(where: TUniqueWhere): Promise<Nullable<TModel>>;

  findMany(args?: TFindManyArgs): Promise<TModel[]>;

  delete(where: TUniqueWhere): Promise<TModel>;
}

