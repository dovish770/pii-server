/*
  Warnings:

  - `users.user_name_hash` is no longer unique: two users may now share the same user name.
    The unique index is replaced by a plain index, so lookups by user name stay indexed but
    are no longer guaranteed to match at most one row. `GET user/name/:userName` and
    `GET user/id/:userName` therefore return the first match, and a user name can no longer
    be treated as an identifier. `id` and `phone_number_hash` remain unique.

*/
-- DropIndex
DROP INDEX "users_user_name_hash_key";

-- CreateIndex
CREATE INDEX "users_user_name_hash_idx" ON "users"("user_name_hash");
