/**
 * One-off backfill for `users.first_name_hash` / `users.last_name_hash` (REQUESTLY-1018).
 *
 * Walks the whole users table in pages, decrypts each `user_name`, splits it (last word →
 * last name, the rest → first name) and stores the HMAC hash of each part. Single-word
 * names get NULL in both columns. Only the two hash columns are written, so encrypted
 * data and the other hashes are left untouched.
 *
 * Safe to re-run: every row is recomputed from its current `user_name`.
 * A failure on one row is logged and skipped; the exit code is non-zero if any row failed.
 *
 * Run: npm run script:backfill-user-name-part-hashes
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from 'src/app.module';
import { UsersRepository } from 'src/modules/users/repository/users.repository';
import { AppLogger } from '@infrastructure/logger/app-logger.class';
import { extractErrorMessage } from '@utils/errors.util';
import {
  USER_FIELDS,
  USER_NAME_PARTS_BACKFILL_BATCH_SIZE,
  USER_NAME_PARTS_BACKFILL_EVENTS,
} from '@constants/modules/user.constants';

async function backfillUserNamePartHashes(): Promise<number> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const usersRepository = app.get(UsersRepository, { strict: false });

  let processed = 0;
  let split = 0;
  let singleWord = 0;
  let failed = 0;

  AppLogger.event(USER_NAME_PARTS_BACKFILL_EVENTS.STARTED, {
    batchSize: USER_NAME_PARTS_BACKFILL_BATCH_SIZE,
  });

  try {
    for (let skip = 0; ; skip += USER_NAME_PARTS_BACKFILL_BATCH_SIZE) {
      const users = await usersRepository.findPage(skip, USER_NAME_PARTS_BACKFILL_BATCH_SIZE);
      if (users.length === 0) {
        break;
      }

      for (const user of users) {
        processed += 1;
        try {
          const hashes = usersRepository.hashUserNameParts(user.user_name);
          await usersRepository.setUserNamePartHashes(user.id, hashes);
          if (hashes[USER_FIELDS.FIRST_NAME_HASH] === null) {
            singleWord += 1;
          } else {
            split += 1;
          }
        } catch (error: unknown) {
          failed += 1;
          AppLogger.event(USER_NAME_PARTS_BACKFILL_EVENTS.ROW_FAILED, {
            userId: user.id,
            error: extractErrorMessage(error),
          });
        }
      }
    }
  } finally {
    await app.close();
  }

  AppLogger.event(USER_NAME_PARTS_BACKFILL_EVENTS.FINISHED, {
    processed,
    split,
    singleWord,
    failed,
  });
  return failed;
}

backfillUserNamePartHashes()
  .then((failed) => {
    process.exit(failed > 0 ? 1 : 0);
  })
  .catch((error: unknown) => {
    AppLogger.event(USER_NAME_PARTS_BACKFILL_EVENTS.ABORTED, {
      error: extractErrorMessage(error),
    });
    process.exit(1);
  });
