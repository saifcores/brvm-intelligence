import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  const prisma = {
    $queryRaw: vi.fn(),
  };

  async function createController(): Promise<HealthController> {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    return moduleRef.get(HealthController);
  }

  beforeEach(() => {
    prisma.$queryRaw.mockReset();
  });

  it('reports the database as up', async () => {
    prisma.$queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    const controller = await createController();

    await expect(controller.getHealth()).resolves.toEqual({
      status: 'ok',
      service: 'brvm-intelligence-api',
      database: 'up',
    });
  });

  it('returns 503 when the database does not respond', async () => {
    prisma.$queryRaw.mockRejectedValue(new Error('connect ECONNREFUSED'));
    const controller = await createController();

    await expect(controller.getHealth()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
