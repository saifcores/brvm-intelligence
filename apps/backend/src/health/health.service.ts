import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export type HealthReport = {
  status: 'ok' | 'error';
  service: 'brvm-intelligence-api';
  database: 'up' | 'down';
};

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthReport> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        service: 'brvm-intelligence-api',
        database: 'up',
      };
    } catch {
      return {
        status: 'error',
        service: 'brvm-intelligence-api',
        database: 'down',
      };
    }
  }
}
