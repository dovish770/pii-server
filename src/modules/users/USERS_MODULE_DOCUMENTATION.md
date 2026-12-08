# Users Module — Documentation

## 1. Module purpose and domain

The **Users** module is a NestJS feature module that owns the **user** domain in the PII server. It is responsible for:

- **User lifecycle**: Creating users with PII (e.g. `user_name`, `phone_number`).
- **Identity & auth**: Token refresh and login by user ID, returning decrypted PII where needed.
- **Lookups**: Resolving user by username (name or ID) and by phone number. **User names are not unique** (only `id` and `phone_number_hash` are), so username lookups return the first match.

All operations use **encryption at rest** and **hashed lookups** for sensitive fields (`user_name`, `phone_number`) via the shared infrastructure (EncryptionService, HashService, BaseRepository).

---

## 2. Folder and file structure

```
src/modules/users/
├── __tests__/
│   ├── users.controller.spec.ts
│   ├── users.repository.spec.ts
│   └── users.service.spec.ts
├── decorators/
│   └── user.contract.ts          # Route contracts (Zod validation decorators)
├── dto/
│   └── user.schema.ts            # Zod schemas and DTO types for API I/O
├── repository/
│   └── users.repository.ts       # Prisma-backed repository with encryption/hashing
├── users.controller.ts           # HTTP API controller
├── users.module.ts               # Module definition
└── users.service.ts              # Application service (orchestration, logging, errors)
```

**Related shared assets (outside the module):**

- `src/common/constants/api/api.constants.ts` — `API_ROUTE_PREFIX`, `API_PARAM_KEYS`
- `src/common/constants/api/user.constants.ts` — `USER_ROUTES`, `USER_ERRORS`, `USER_EVENTS`, `USER_FIELDS`, `USER_HASHABLE_FIELDS` (see below)
- `src/common/constants/tests/userTests.constants.ts` — test-only constants for users specs (see **Test constants** below)
- `src/common/infrastructure/` — EncryptionModule, HashService, BaseRepository, Zod pipes/interceptors

**User constants (`user.constants.ts`) — recent change:**  
`USER_FIELDS` was introduced as a single source of truth for User model field names (`id`, `user_name`, `phone_number`, `user_name_hash`, `phone_number_hash`). `USER_HASHABLE_FIELDS` is now derived from it: `[USER_FIELDS.USER_NAME, USER_FIELDS.PHONE_NUMBER]`, so hashable fields stay in sync with the field set.

---

## 3. Imported modules and reason for import

| Import | Reason |
|--------|--------|
| **EncryptionModule** | Provides `EncryptionService` for encrypting/decrypting PII. Required by `UsersRepository` (injected via factory). |

**Note:** `PrismaService` and `HashService` are **not** imported via a module:

- **PrismaService** comes from the **global** `PrismaModule` (registered in `AppModule`).
- **HashService** is listed as a **provider** directly in `UsersModule` (no dedicated HashModule).

---

## 4. Providers and their roles

| Provider | Role |
|----------|------|
| **HashService** | HMAC-based hashing for `user_name` and `phone_number`; used for lookup keys and by `BaseRepository` hashing. Injected into `UsersRepository` factory. |
| **UsersRepository** | **Factory provider.** Builds `UsersRepository` with `PrismaService.users`, `EncryptionService`, and `HashService`. Encapsulates CRUD, encryption, hashing, and user-specific lookups (`findById`, `findByUserName`, `findByPhoneNumber`, `findIdsByPhoneNumber`, `findIdsByName`). |
| **UsersRepository — name-part hashes** | On `create`, and on `update` when `user_name` changes, the repository also stores `first_name_hash` and `last_name_hash`: `splitUserName` (`@utils/user.util`) treats the last word as the last name and the rest as the first name (whitespace normalised). A single-word name stores `null` in both, since the full name is already searchable via `user_name_hash`. Existing rows are filled by `npm run script:backfill-user-name-part-hashes` (`src/scripts/backfill-user-name-part-hashes.ts`; idempotent, writes only the two hash columns). |
| **UsersService** | Application service: orchestrates repository calls, maps to API DTOs, throws `BusinessException` (e.g. `USER_NOT_FOUND`), and logs events via `AppLogger`. |

**Provider flow:**

```
PrismaService (global) + EncryptionService (EncryptionModule) + HashService
    → UsersRepository (factory)
    → UsersService
    → UsersController
```

---

## 5. Controllers and routes

**Controller:** `UsersController`  
**Route prefix:** `API_ROUTE_PREFIX` → `api` (from `api.constants.ts`).

| Method | Path | Handler | Contract (validation) |
|--------|------|---------|------------------------|
| POST | `api/user` | `createUser` | `CreateUserContract` — body: `CreateUserInputSchema`, response: `CreateUserResponseSchema` |
| GET | `api/user/token/:id` | `refreshToken` | `UserTokenContract` — params: `UserIdParamSchema`, response: `UserTokenResponseSchema` |
| GET | `api/user/auth/:id` | `login` | `UserAuthContract` — params: `UserIdParamSchema`, response: `UserLoginResponseSchema` |
| GET | `api/user/id/:userName` | `getUserIdByUsername` | `GetUserIdByUsernameContract` — params: `UserNameParamSchema`, response: `UserIdOnlyResponseSchema` |
| GET | `api/user/by-phone/:phoneNumber` | `findByPhone` | `FindByPhoneContract` — params: `UserPhoneParamSchema`, response: `UserByPhoneResponseSchema` (the user, or `false` when no match — never 404) |
| GET | `api/user/by-value/:value` | `getUserIdsByKey` | `GetUserIdsByKeyContract` — params: `UserSearchKeyParamSchema` (trimmed, non-blank), response: `UserIdsByKeyResponseSchema` (array of ids; empty when nothing matches — never 404) |

Path segments use `API_PARAM_KEYS`: `id`, `userName`, `phoneNumber`, `value`.

**`GET api/user/by-value/:value` search rules** (REQUESTLY-1017):
- `isPhoneNumber` (`@utils/user.util`, `PHONE_NUMBER_REGEX`: optional `+`, 7–15 digits) decides the search type.
- Phone number → matched only against `phone_number_hash`.
- Otherwise a name → `getNameSearchWords` splits it on whitespace and keeps the **last two** words.
- **Two words** (`w1 w2`) → first an exact search (`findIdsByExactName`, one `OR` query): `first_name = w1 AND last_name = w2`, or `first_name = w2 AND last_name = w1`, or `first_name = "w1 w2"`, or `user_name =` the whole value. If it returns any ids, those are the result. Only when it finds nothing, a fallback search (`findIdsByName`) returns every user whose `first_name_hash` or `last_name_hash` equals **either** word.
- **One word** → matched against `first_name_hash`, `last_name_hash` and `user_name_hash` (one `OR` query).
- Only `id` is selected, so no PII column is read or decrypted. Matching is exact hash equality (no partial/case-insensitive match).

---

## 5.1. Test constants

User tests rely on shared constants in `src/common/constants/tests/userTests.constants.ts` to keep test data and spec names consistent.

| Constant | Purpose |
|----------|---------|
| **TEST_IDS** | User IDs used in tests (e.g. `ONE`, `ID1`). |
| **TEST_USER_NAMES** | Usernames for tests (e.g. `U`, `U2`, `ALICE`, `X`). |
| **TEST_PHONE_NUMBERS** | Phone values for tests (e.g. `P`, `HP`, `PLUS_1`, `PLUS_123`). |
| **TEST_HASH** | Hash values/prefixes for repository tests (e.g. `PREFIX`, `H1`, `HASH_ALICE`). |
| **TEST_PRISMA_CODE** | Prisma error codes (e.g. `UNIQUE_VIOLATION: 'P2002'`). |
| **USER_FIELDS** | Model/response field names for test data shapes (mirrors `user.constants.ts` for test usage). |
| **DESCRIBE_NAMES** | `describe()` block names (e.g. `UsersRepository`, `UsersService`, `UsersController`, `createUser`). |
| **REPO_IT_NAMES** | Repository spec `it()` descriptions (e.g. create/update hashing, findUnique decrypt, unique violation). |
| **SERVICE_IT_NAMES** | Service spec `it()` descriptions (e.g. create response, token payload, USER_NOT_FOUND, find by phone). |
| **CONTROLLER_IT_NAMES** | Controller spec `it()` descriptions (e.g. delegates to service, uses param id/userName/phoneNumber). |

Used by: `users.repository.spec.ts`, `users.service.spec.ts`, `users.controller.spec.ts`.

---

## 6. Exports and usage

| Export | Consumer | Usage |
|--------|----------|--------|
| **UsersService** | Other feature modules | Allows other modules to reuse user creation, lookups, token/login, and phone lookup logic without duplicating repository or encryption logic. |

The module does **not** export `UsersRepository` or `HashService`; only `UsersService` is part of the public API.

---

## 7. Dependencies between components

```
UsersModule
  ├── imports: EncryptionModule
  ├── UsersController
  │     └── depends on: UsersService
  ├── UsersService
  │     └── depends on: UsersRepository, AppLogger (static), USER_EVENTS, USER_ERRORS
  └── UsersRepository
        └── extends BaseRepository; depends on: PrismaService.users, EncryptionService, HashService
```

**External (global or app-level):**

- **PrismaService** — from `PrismaModule` (global).
- **ConfigService** — from `ConfigModule` (global), used by `HashService`.
- **AppLogger** — static usage in `UsersService` for event logging.

**Data flow:**

- **Request** → Controller (route + contract decorators) → Service → Repository → Prisma + Encryption + Hash.
- **Response** → Repository (decrypted) → Service (to DTO) → Controller → Zod response interceptor (per route).

---

## 8. Guards, filters, interceptors, and pipes

Applied **at app level** (in `main.ts`), thus apply to all users routes:

- **AllExceptionsFilter** — Normalizes exceptions (e.g. Zod, `BusinessException`) into a consistent HTTP response.
- **LoggingInterceptor** — Request/response logging for the whole app.

Applied **per route** via the user **contract** decorators in `user.contract.ts`:

- **Pipes:** `ZodValidationPipe` — Used by `ValidateBody` and `ValidateParams` to validate request body and path parameters with the given Zod schema.
- **Interceptors:** `ZodResponseInterceptor` — Used by `ValidateResponse` to validate and serialize the handler response with the given Zod schema.

So:

- **Guards:** None in this module.
- **Filters:** Global `AllExceptionsFilter`.
- **Interceptors:** Global `LoggingInterceptor`; per-route `ZodResponseInterceptor` via each contract.
- **Pipes:** Per-route `ZodValidationPipe` via each contract (body/params).

---

## 9. Naming conventions

- **Module/Controller/Service:** `UsersModule`, `UsersController`, `UsersService` (plural).
- **Repository:** `UsersRepository` (plural), file `users.repository.ts`.
- **Constants:** `USER_ROUTES`, `USER_ERRORS`, `USER_EVENTS`, `USER_FIELDS`, `USER_HASHABLE_FIELDS` (prefix `USER_`). `USER_HASHABLE_FIELDS` is derived from `USER_FIELDS`.
- **Routes:** Paths in `USER_ROUTES` (e.g. `user`, `user/token/:id`); param keys in `API_PARAM_KEYS` (`id`, `userName`, `phoneNumber`).
- **Contracts:** `CreateUserContract`, `UserTokenContract`, `UserAuthContract`, `GetUserIdByUsernameContract`, `FindByPhoneContract` (suffix `Contract`).
- **DTOs/Schemas:** `CreateUserInputSchema` / `CreateUserInputDto`; response types like `UserTokenResponseDto`, `UserIdOnlyResponseDto` (suffix `Schema` for Zod, `Dto` for types).
- **Files:** `user.schema.ts`, `user.contract.ts` (singular `user` for domain); `users.module.ts`, `users.controller.ts`, `users.service.ts` (plural `users` for module/class names).

---

## 10. Integration with the rest of the application

- **AppModule** imports `UsersModule` (along with `ConfigModule`, `EncryptionModule`, `PrismaModule`). No other feature modules are shown importing `UsersModule` in the scanned files; they can import it when they need `UsersService`.
- **Config:** Uses global `ConfigModule`; `HashService` depends on `CONFIG_KEYS.HASH_KEY`.
- **Database:** Uses Prisma; `Users` model and delegate from `src/generated`; access via global `PrismaService`.
- **Encryption:** Uses global `EncryptionModule` (`EncryptionService`) for field-level encryption/decryption and consistent handling of PII.
- **Logging:** Uses `AppLogger.event()` for domain events (e.g. `USER_CREATED`, `USER_TOKEN_REFRESHED`).
- **Errors:** Uses `BusinessException` with `USER_ERRORS.USER_NOT_FOUND` (and relies on global filter for HTTP shape).
- **Validation:** Request/response contracts are defined in the users module (decorators + DTOs); validation is performed by shared Zod infrastructure (pipes and response interceptor).

The users module is the single place that owns user creation, lookups by username/phone, and token/login responses, and exposes that capability to the rest of the app through `UsersService`.
