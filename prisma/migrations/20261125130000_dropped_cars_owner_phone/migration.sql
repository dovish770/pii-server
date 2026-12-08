/*
  Drops `cars.owner_phone` and `cars.owner_phone_hash` (and the hash's index): the car's
  owner is identified through the users table, so the PII server no longer keeps a
  separate copy of the owner's phone number per car.

  Warning: both columns and all of their data will be lost.
*/
-- DropIndex
DROP INDEX "cars_owner_phone_hash_idx";

-- AlterTable
ALTER TABLE "cars" DROP COLUMN "owner_phone",
DROP COLUMN "owner_phone_hash";
