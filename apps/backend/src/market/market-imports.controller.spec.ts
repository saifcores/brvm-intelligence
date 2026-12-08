import {
  BadRequestException,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import { ImportBatchStatus } from '../generated/prisma/client.js';
import { ImportFileRejectedError } from './import-file-rejected.error.js';
import { MAX_IMPORT_FILE_BYTES } from './import-file.limits.js';
import { ImportService } from './import.service.js';
import { MarketImportsController } from './market-imports.controller.js';
import { MarketQueryService } from './market-query.service.js';

describe('MarketImportsController', () => {
  const imports = {
    importFile: vi.fn(),
  };
  const queries = {
    listImports: vi.fn(),
    getImport: vi.fn(),
  };

  async function createController(): Promise<MarketImportsController> {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot({
          throttlers: [{ name: 'default', ttl: 60_000, limit: 100 }],
        }),
      ],
      controllers: [MarketImportsController],
      providers: [
        { provide: ImportService, useValue: imports },
        { provide: MarketQueryService, useValue: queries },
      ],
    }).compile();

    return moduleRef.get(MarketImportsController);
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an import and returns 201', async () => {
    const controller = await createController();
    const res = { status: vi.fn() };
    imports.importFile.mockResolvedValue({
      id: 'batch_1',
      fileName: 'eod.csv',
      contentChecksum: 'abc',
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date('2026-12-05T12:00:00.000Z'),
      alreadyProcessed: false,
      dataSource: { code: 'csv_eod', category: 'imported' },
      issues: [],
    });

    const body = await controller.createImport(
      {
        buffer: Buffer.from('symbol,session_date,close\nSNTS,2026-12-05,100\n'),
        originalname: 'eod.csv',
        mimetype: 'text/csv',
      },
      res as never,
    );

    expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
    expect(body).toMatchObject({
      id: 'batch_1',
      alreadyProcessed: false,
      importedAt: '2026-12-05T12:00:00.000Z',
    });
  });

  it('returns 200 when the checksum was already processed', async () => {
    const controller = await createController();
    const res = { status: vi.fn() };
    imports.importFile.mockResolvedValue({
      id: 'batch_1',
      fileName: 'eod.csv',
      contentChecksum: 'abc',
      status: ImportBatchStatus.applied,
      acceptedCount: 1,
      rejectedCount: 0,
      importedAt: new Date('2026-12-05T12:00:00.000Z'),
      alreadyProcessed: true,
      dataSource: { code: 'csv_eod', category: 'imported' },
      issues: [],
    });

    await controller.createImport(
      {
        buffer: Buffer.from('symbol,session_date,close\nSNTS,2026-12-05,100\n'),
        originalname: 'eod.csv',
        mimetype: 'text/csv',
      },
      res as never,
    );

    expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
  });

  it('rejects missing files, non-CSV uploads, and oversized files', async () => {
    const controller = await createController();
    const res = { status: vi.fn() };

    await expect(
      controller.createImport(undefined, res as never),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.createImport(
        {
          buffer: Buffer.from('%PDF'),
          originalname: 'note.pdf',
          mimetype: 'application/pdf',
        },
        res as never,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      controller.createImport(
        {
          buffer: Buffer.alloc(0),
          size: MAX_IMPORT_FILE_BYTES + 1,
          originalname: 'huge.csv',
          mimetype: 'text/csv',
        },
        res as never,
      ),
    ).rejects.toBeInstanceOf(PayloadTooLargeException);
  });

  it('maps parser rejection to 400', async () => {
    const controller = await createController();
    const res = { status: vi.fn() };
    imports.importFile.mockRejectedValue(
      new ImportFileRejectedError('En-tête CSV invalide'),
    );

    await expect(
      controller.createImport(
        {
          buffer: Buffer.from('bad'),
          originalname: 'eod.csv',
          mimetype: 'text/csv',
        },
        res as never,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('lists and loads imports', async () => {
    const controller = await createController();
    queries.listImports.mockResolvedValue([{ id: 'batch_1' }]);
    queries.getImport.mockResolvedValue({ id: 'batch_1' });

    await expect(controller.listImports({ limit: 10 })).resolves.toEqual([
      { id: 'batch_1' },
    ]);
    await expect(controller.getImport('batch_1')).resolves.toEqual({
      id: 'batch_1',
    });
  });
});
