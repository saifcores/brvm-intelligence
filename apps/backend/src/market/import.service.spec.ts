import { createHash } from 'node:crypto';
import { Test } from '@nestjs/testing';
import {
  DataCategory,
  ImportBatchStatus,
  Prisma,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DataSourceService } from './data-source.service.js';
import { ImportFileRejectedError } from './import-file-rejected.error.js';
import { ImportService } from './import.service.js';

function checksumOf(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

describe('ImportService', () => {
  const dataSource = {
    id: 'ds_1',
    code: 'csv_eod',
    name: 'CSV end-of-day import',
    category: DataCategory.imported,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const prisma = {
    importBatch: {
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
    },
    importRowIssue: {
      createMany: vi.fn(),
    },
    instrument: {
      upsert: vi.fn(),
    },
    priceBar: {
      upsert: vi.fn(),
    },
    dataSource: {
      upsert: vi.fn(),
    },
    $transaction: vi.fn(),
  };

  const dataSources = {
    ensureCsvEodSource: vi.fn(),
  };

  async function createService(): Promise<ImportService> {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ImportService,
        { provide: PrismaService, useValue: prisma },
        { provide: DataSourceService, useValue: dataSources },
      ],
    }).compile();

    return moduleRef.get(ImportService);
  }

  beforeEach(() => {
    vi.clearAllMocks();
    dataSources.ensureCsvEodSource.mockResolvedValue(dataSource);
    prisma.$transaction.mockImplementation(
      async (fn: (tx: typeof prisma) => Promise<unknown>) => fn(prisma),
    );
  });

  it('imports a valid CSV (happy path)', async () => {
    const csv = Buffer.from(
      [
        'symbol,session_date,close,volume,currency,name',
        'SNTS,2026-12-05,18500.5,1200,XOF,Sonatel',
      ].join('\n'),
      'utf8',
    );
    const checksum = checksumOf(csv);
    const createdBatch = {
      id: 'batch_1',
      dataSourceId: dataSource.id,
      fileName: 'eod.csv',
      contentChecksum: checksum,
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date('2026-12-05T12:00:00.000Z'),
      createdAt: new Date('2026-12-05T12:00:00.000Z'),
      updatedAt: new Date('2026-12-05T12:00:00.000Z'),
    };
    const loaded = {
      ...createdBatch,
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [],
    };

    prisma.importBatch.findUnique.mockResolvedValue(null);
    prisma.importBatch.create.mockResolvedValue(createdBatch);
    prisma.instrument.upsert.mockResolvedValue({
      id: 'inst_1',
      symbol: 'SNTS',
      name: 'Sonatel',
    });
    prisma.priceBar.upsert.mockResolvedValue({});
    prisma.importBatch.findUniqueOrThrow.mockResolvedValue(loaded);

    const service = await createService();
    const result = await service.importFile(csv, 'eod.csv');

    expect(result).toMatchObject({
      id: 'batch_1',
      alreadyProcessed: false,
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      contentChecksum: checksum,
      dataSource: { code: 'csv_eod', category: 'imported' },
    });
    expect(prisma.instrument.upsert).toHaveBeenCalledOnce();
    expect(prisma.priceBar.upsert).toHaveBeenCalledOnce();
    expect(prisma.importRowIssue.createMany).not.toHaveBeenCalled();
  });

  it('returns the existing batch when checksum already exists', async () => {
    const csv = Buffer.from(
      'symbol,session_date,close\nSNTS,2026-12-05,100\n',
      'utf8',
    );
    const checksum = checksumOf(csv);
    const existing = {
      id: 'batch_existing',
      dataSourceId: dataSource.id,
      fileName: 'eod.csv',
      contentChecksum: checksum,
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date('2026-12-01T00:00:00.000Z'),
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
      updatedAt: new Date('2026-12-01T00:00:00.000Z'),
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [],
    };

    prisma.importBatch.findUnique.mockResolvedValue(existing);

    const service = await createService();
    const result = await service.importFile(csv, 'eod-again.csv');

    expect(result.alreadyProcessed).toBe(true);
    expect(result.id).toBe('batch_existing');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('upserts price bars for the same instrument and session date', async () => {
    const csv = Buffer.from(
      'symbol,session_date,close\nSNTS,2026-12-05,200\n',
      'utf8',
    );
    prisma.importBatch.findUnique.mockResolvedValue(null);
    prisma.importBatch.create.mockResolvedValue({
      id: 'batch_2',
      dataSourceId: dataSource.id,
      fileName: 'update.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prisma.instrument.upsert.mockResolvedValue({
      id: 'inst_1',
      symbol: 'SNTS',
      name: null,
    });
    prisma.priceBar.upsert.mockResolvedValue({});
    prisma.importBatch.findUniqueOrThrow.mockResolvedValue({
      id: 'batch_2',
      dataSourceId: dataSource.id,
      fileName: 'update.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [],
    });

    const service = await createService();
    await service.importFile(csv, 'update.csv');

    expect(prisma.priceBar.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          instrumentId_sessionDate: {
            instrumentId: 'inst_1',
            sessionDate: new Date(Date.UTC(2026, 11, 5)),
          },
        },
        update: expect.objectContaining({
          close: new Prisma.Decimal('200'),
          importBatchId: 'batch_2',
        }),
      }),
    );
  });

  it('persists partial imports with row issues', async () => {
    const csv = Buffer.from(
      [
        'symbol,session_date,close',
        'SNTS,2026-12-05,100',
        'BAD,not-a-date,100',
      ].join('\n'),
      'utf8',
    );
    prisma.importBatch.findUnique.mockResolvedValue(null);
    prisma.importBatch.create.mockResolvedValue({
      id: 'batch_partial',
      dataSourceId: dataSource.id,
      fileName: 'partial.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.partial,
      acceptedCount: 1,
      rejectedCount: 1,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prisma.instrument.upsert.mockResolvedValue({
      id: 'inst_1',
      symbol: 'SNTS',
      name: null,
    });
    prisma.priceBar.upsert.mockResolvedValue({});
    prisma.importRowIssue.createMany.mockResolvedValue({ count: 1 });
    prisma.importBatch.findUniqueOrThrow.mockResolvedValue({
      id: 'batch_partial',
      dataSourceId: dataSource.id,
      fileName: 'partial.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.partial,
      acceptedCount: 1,
      rejectedCount: 1,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [{ rowNumber: 3, reason: 'session_date invalid' }],
    });

    const service = await createService();
    const result = await service.importFile(csv, 'partial.csv');

    expect(result.status).toBe(ImportBatchStatus.partial);
    expect(result.acceptedCount).toBe(1);
    expect(result.rejectedCount).toBe(1);
    expect(prisma.importRowIssue.createMany).toHaveBeenCalledOnce();
    expect(prisma.importBatch.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: ImportBatchStatus.partial,
          acceptedCount: 1,
          rejectedCount: 1,
        }),
      }),
    );
  });

  it('marks header-only CSV as failed with zero price bars', async () => {
    const csv = Buffer.from('symbol,session_date,close\n', 'utf8');
    prisma.importBatch.findUnique.mockResolvedValue(null);
    prisma.importBatch.create.mockResolvedValue({
      id: 'batch_failed',
      dataSourceId: dataSource.id,
      fileName: 'empty.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.failed,
      acceptedCount: 0,
      rejectedCount: 0,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prisma.importBatch.findUniqueOrThrow.mockResolvedValue({
      id: 'batch_failed',
      dataSourceId: dataSource.id,
      fileName: 'empty.csv',
      contentChecksum: checksumOf(csv),
      status: ImportBatchStatus.failed,
      acceptedCount: 0,
      rejectedCount: 0,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [],
    });

    const service = await createService();
    const result = await service.importFile(csv, 'empty.csv');

    expect(result.status).toBe(ImportBatchStatus.failed);
    expect(result.acceptedCount).toBe(0);
    expect(prisma.priceBar.upsert).not.toHaveBeenCalled();
  });

  it('rejects an unreadable CSV before writing', async () => {
    prisma.importBatch.findUnique.mockResolvedValue(null);
    const service = await createService();

    await expect(
      service.importFile(Buffer.from([0xff, 0xfe, 0x00]), 'bad.csv'),
    ).rejects.toBeInstanceOf(ImportFileRejectedError);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns alreadyProcessed when checksum unique conflict races', async () => {
    const csv = Buffer.from(
      'symbol,session_date,close\nSNTS,2026-12-05,100\n',
      'utf8',
    );
    const checksum = checksumOf(csv);
    const existing = {
      id: 'batch_race',
      dataSourceId: dataSource.id,
      fileName: 'eod.csv',
      contentChecksum: checksum,
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      dataSource: {
        code: dataSource.code,
        category: dataSource.category,
      },
      rowIssues: [],
    };

    prisma.importBatch.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existing);
    prisma.$transaction.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.1',
        meta: { target: ['contentChecksum'] },
      }),
    );

    const service = await createService();
    const result = await service.importFile(csv, 'eod.csv');

    expect(result.alreadyProcessed).toBe(true);
    expect(result.id).toBe('batch_race');
  });
});
