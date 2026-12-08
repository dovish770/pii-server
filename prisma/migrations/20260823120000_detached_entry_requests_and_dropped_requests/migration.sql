/*
  Warnings:

  - `entry_confirmation_requests` is no longer a child of `requests`: the foreign key is
    dropped and `req_id` is renamed to `id`. Entry confirmation requests are served by
    their own module and no longer carry `requester_name` / `requester_phone`.
  - The `requests` table is dropped. It had no remaining dependents once both detail
    tables became standalone, and its only columns were the requester fields that are no
    longer read by any endpoint. Any data still in it is lost.

*/
-- DropForeignKey
ALTER TABLE "entry_confirmation_requests" DROP CONSTRAINT "entry_confirmation_requests_req_id_fkey";

-- RenameColumn
ALTER TABLE "entry_confirmation_requests" RENAME COLUMN "req_id" TO "id";

-- DropTable
DROP TABLE "requests";
