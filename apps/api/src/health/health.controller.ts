import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { PrismaService } from '../prisma/prisma.service.js';
import { ApiServiceUnavailableResponse } from '@nestjs/swagger';
import { HealthResponseDto } from './dto/health-response.dto.js';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /** Check API and database readiness. */
  @AllowAnonymous()
  @ApiServiceUnavailableResponse({ description: 'Database unavailable' })
  @Get()
  async check(): Promise<HealthResponseDto> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      throw new ServiceUnavailableException('Database not available');
    }

    return {
      status: 'ok',
      database: 'up',
    };
  }
}
