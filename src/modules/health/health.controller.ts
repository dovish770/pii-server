import { Controller, Get, Header } from '@nestjs/common';
import { HEALTH_ROUTES } from '@constants/modules/health.constants';
import { HealthService } from './health.service';

@Controller(HEALTH_ROUTES.ROOT)
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @Header('Content-Type', 'text/plain')
  getHealth(): Record<string, string> {
    return this.healthService.getHealth();
  }
}
