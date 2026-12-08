import 'reflect-metadata';
import { MESSAGES } from '@constants/general.constants';
import { bootstrap } from './bootstrap';

bootstrap().catch((error) => {
  console.error(MESSAGES.NEST_BOOTSTRAP_FAILED, error);
  process.exit(1);
});
