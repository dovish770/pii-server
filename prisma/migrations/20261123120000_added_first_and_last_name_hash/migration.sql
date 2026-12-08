/*
  Adds searchable hashes of the first and last name parts of `users.user_name`.

  Both columns are nullable: a user name made of a single word is not split, so both
  stay NULL for it (the full name is already searchable via `user_name_hash`).
  Existing rows are filled by `npm run script:backfill-user-name-part-hashes`.
*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "first_name_hash" TEXT,
ADD COLUMN     "last_name_hash" TEXT;

-- CreateIndex
CREATE INDEX "users_first_name_hash_idx" ON "users"("first_name_hash");

-- CreateIndex
CREATE INDEX "users_last_name_hash_idx" ON "users"("last_name_hash");
