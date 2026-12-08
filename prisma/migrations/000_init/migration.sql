-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "comments" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "authorized_forms_users" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "phone_hash" TEXT NOT NULL,

    CONSTRAINT "authorized_forms_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "phone_number_hash" TEXT NOT NULL,
    "user_name" TEXT NOT NULL,
    "user_name_hash" TEXT NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cars" (
    "id" TEXT NOT NULL,
    "vehicle_number" TEXT NOT NULL,
    "vehicle_number_hash" TEXT NOT NULL,
    "owner_name" TEXT NOT NULL,
    "owner_phone" TEXT NOT NULL,
    "owner_phone_hash" TEXT NOT NULL,

    CONSTRAINT "cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entry_confirmation_requests" (
    "req_id" TEXT NOT NULL,
    "id_number" TEXT NOT NULL,
    "confirmation_owner_phone" TEXT NOT NULL,
    "rank" TEXT,
    "vehicle_number" TEXT,
    "military_id" TEXT,
    "escort_military_id" TEXT,
    "escort_phone" TEXT,

    CONSTRAINT "entry_confirmation_requests_pkey" PRIMARY KEY ("req_id")
);

-- CreateTable
CREATE TABLE "requests" (
    "id" TEXT NOT NULL,
    "requester_phone" TEXT NOT NULL,
    "requester_name" TEXT NOT NULL,

    CONSTRAINT "requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cars_requests" (
    "req_id" TEXT NOT NULL,
    "plate_number" TEXT,
    "operator_name" TEXT,
    "operator_phone" TEXT,
    "authorizer_name" TEXT,
    "authorizer_phone" TEXT,
    "counterparty_name" TEXT,
    "counterparty_phone" TEXT,
    "counterparty_plate_number" TEXT,
    "counterparty_policy_number" TEXT,
    "counterparty_national_id" TEXT,
    "counterparty_license_number" TEXT,

    CONSTRAINT "cars_requests_pkey" PRIMARY KEY ("req_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "authorized_forms_users_phone_hash_key" ON "authorized_forms_users"("phone_hash");

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_number_hash_key" ON "users"("phone_number_hash");

-- CreateIndex
CREATE UNIQUE INDEX "users_user_name_hash_key" ON "users"("user_name_hash");

-- CreateIndex
CREATE UNIQUE INDEX "cars_vehicle_number_hash_key" ON "cars"("vehicle_number_hash");

-- CreateIndex
CREATE INDEX "cars_owner_phone_hash_idx" ON "cars"("owner_phone_hash");

-- AddForeignKey
ALTER TABLE "entry_confirmation_requests" ADD CONSTRAINT "entry_confirmation_requests_req_id_fkey" FOREIGN KEY ("req_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cars_requests" ADD CONSTRAINT "cars_requests_req_id_fkey" FOREIGN KEY ("req_id") REFERENCES "requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

