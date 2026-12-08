# PII Server

A NestJS service that stores personally identifiable information (PII) on behalf of
other backend services. Every sensitive column is encrypted at rest, and fields that
need to be searchable are indexed through a keyed hash instead of plain text, so
the database never holds readable personal data.

## Highlights

- **Field-level encryption** – AES-256-GCM with a random IV per value and an auth tag,
  applied transparently in a generic `BaseRepository`. Rows are decrypted on the way
  out, so services and controllers only ever see plain objects.
- **Searchable without plaintext** – lookups by phone number, user name or plate number
  go through HMAC-SHA-256 hash columns (`*_hash`) with unique constraints and indexes.
- **Contract-first validation** – Zod schemas are generated from the Prisma schema
  (`zod-prisma-types`) and reused for request validation and response shaping, with
  matching Swagger DTOs for the OpenAPI docs.
- **Batch APIs with partial success** – bulk upsert endpoints report per-item failures,
  and batch GET endpoints return `{ found, unfound }` with a reason for every missing id.
- **Safe logging** – structured JSON logs shipped to Elasticsearch; every value is
  masked unless its key is on an explicit allow list.
- **Security in production** – static bearer-token guard, CORS limited to one origin,
  and environment validation with Joi at startup.
- **Consistent wire format** – snake_case in the database and inside the app,
  camelCase on the API, converted by a global pipe and interceptor.

## Tech stack

NestJS 11 · TypeScript · Prisma 7 (PostgreSQL) · Zod 4 · Swagger / OpenAPI ·
Elasticsearch · Jest + Supertest · ESLint · GitLab CI

## Project structure

```
prisma/                    Prisma schema and SQL migrations
src/
  modules/
    users/                 Users (encrypted phone and name, hashed lookups)
    cars/                  Cars (encrypted plate number, hashed lookup)
    car-requests/          Car requests (operator, authorizer and counterparty details)
    entry-requests/        Entry confirmation requests
    health/                Health check
  common/
    infrastructure/        Encryption, hashing, base repository, guards, pipes,
                           interceptors, exception filter, logger
    constants/             Routes, error definitions, Swagger texts, test fixtures
    swagger/               Swagger DTOs and endpoint decorators
    utils/                 Case conversion, config, errors, logging helpers
test/                      End-to-end tests against a real database
```

Each module follows the same layering: controller → service → repository, with Zod
schemas in `dto/` and the route contract (validation + Swagger) in `decorators/`.

## API

All routes are served under `/api`. In development the interactive docs are at
`/api/docs`.

| Resource       | Routes                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| Users          | `user`, `user/:id`, `user/batch/:ids`, `user/by-phone/:phoneNumber`, `user/upsert`, … |
| Cars           | `car`, `car/:id`, `car/batch/:ids`, `car/number/:vehicleNumber`, `car/upsert` |
| Car requests   | `car-request`, `car-request/single/:id`, `car-request/batch/:ids`, `car-request/upsert` |
| Entry requests | `entry-request`, `entry-request/single/:id`, `entry-request/batch/:ids` |
| Health         | `health`                                                               |

## Getting started

Requirements: Node.js 22, PostgreSQL, and an Elasticsearch endpoint for logs.

```bash
npm install
cp .env.example .env          # fill in DATABASE_URL, ENCRYPTION_KEY (64 hex chars), HASH_KEY, ...
npm run prisma:migrate:deploy # apply the migrations
npm run start:dev
```

## Scripts

| Command                | What it does                                     |
| ---------------------- | ------------------------------------------------ |
| `npm run verify`       | Lint, type-check and unit tests                  |
| `npm test`             | Unit tests (Jest)                                |
| `npm run test:e2e`     | End-to-end tests (needs a database in `.env`)    |
| `npm run build`        | Generate the Prisma client and build to `dist/`  |
| `npm run start:prod`   | Run the built server                             |

## CI

`.gitlab-ci.yml` runs install → Prisma generate → lint, type-check and tests in
parallel → build, and publishes the JUnit test report.
