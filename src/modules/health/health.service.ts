import { Injectable } from '@nestjs/common';
import { MESSAGES } from '@constants/general.constants';

@Injectable()
export class HealthService {
  getHealth(): Record<string, string> {
    return {requestly_says: MESSAGES.HELLO_WORLD};
  }
}
