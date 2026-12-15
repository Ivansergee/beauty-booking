import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { HealthController } from './health.controller.js';
import { ServiceUnavailableException } from '@nestjs/common';

describe('HealthController', () => {
  let controller: HealthController;

  const prismaMock = {
    $queryRaw: vi.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    controller = module.get(HealthController);
  });

  it('should return healthy status when database is available', async () => {
    prismaMock.$queryRaw.mockResolvedValueOnce([]);
    const response = await controller.check();
    expect(response).toEqual({ status: 'ok', database: 'up' });
  });

  it('should throw error if database is not available', async () => {
    prismaMock.$queryRaw.mockRejectedValueOnce(new Error('Connection error'));
    await expect(controller.check()).rejects.toThrow(
      new ServiceUnavailableException('Database not available'),
    );
  });
});
