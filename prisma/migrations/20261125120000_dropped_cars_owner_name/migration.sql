/*
  Drops `cars.owner_name`: the car's owner is identified through the users table,
  so the PII server no longer keeps a separate copy of the owner's name per car.

  Warning: the column and all of its data will be lost.
*/
-- AlterTable
ALTER TABLE "cars" DROP COLUMN "owner_name";
