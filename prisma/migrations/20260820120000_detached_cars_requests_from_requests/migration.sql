/*
  Warnings:

  - `cars_requests` is no longer a child of `requests`: the foreign key is dropped and
    `req_id` is renamed to `id`. Car requests are served by their own module and no longer
    carry `requester_name` / `requester_phone`.
  - `requests` and `entry_confirmation_requests` are left untouched; entry confirmation
    requests still read the requester fields from `requests`.

*/
-- DropForeignKey
ALTER TABLE "cars_requests" DROP CONSTRAINT "cars_requests_req_id_fkey";

-- RenameColumn
ALTER TABLE "cars_requests" RENAME COLUMN "req_id" TO "id";
