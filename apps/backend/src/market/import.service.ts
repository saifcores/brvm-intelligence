import { createHash } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import {
  ImportBatchStatus,
  Prisma,
  type DataCategory,
  type DataSource,
  type ImportBatch,
  type ImportRowIssue,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { parseCsvEod } from './csv/csv-eod.parser.js';
import { DataSourceService } from './data-source.service.js';
import { ImportFileRejectedError } from './import-file-rejected.error.js';

export type ImportBatchResult = {
  id: string;
  fileName: string;
  contentChecksum: string;
  status: ImportBatchStatus;
  acceptedCount: number;
  rejectedCount: number;
  importedAt: Date;
  alreadyProcessed: boolean;
  dataSource: { code: string; category: DataCategory };
  issues: { rowNumber: number; reason: string }[];
};

type BatchWithRelations = ImportBatch & {
  dataSource: Pick<DataSource, 'code' | 'category'>;
  rowIssues: Pick<ImportRowIssue, 'rowNumber' | 'reason'>[];
};

@Injectable()
export class ImportService {
  private readonly logger = new Logger(ImportService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dataSources: DataSourceService,
  ) {}

  async importFile(
    buffer: Buffer,
    fileName: string,
  ): Promise<ImportBatchResult> {
    const checksum = sha256Hex(buffer);
    this.logger.log(
      JSON.stringify({
        event: 'import.start',
        fileName,
        bytes: buffer.byteLength,
        checksum,
      }),
    );

    const existing = await this.findBatchByChecksum(checksum);
    if (existing) {
      this.logger.log(
        JSON.stringify({
          event: 'import.duplicate',
          batchId: existing.id,
          checksum,
        }),
      );
      return this.toResult(existing, true);
    }

    const parsed = parseCsvEod(buffer);
    if (!parsed.ok) {
      this.logger.warn(
        JSON.stringify({
          event: 'import.rejected_file',
          fileName,
          reason: parsed.reason,
        }),
      );
      throw new ImportFileRejectedError(parsed.reason);
    }

    const acceptedCount = parsed.accepted.length;
    const rejectedCount = parsed.issues.length;
    const status = resolveBatchStatus(acceptedCount, rejectedCount);

    try {
      const batch = await this.prisma.$transaction(async (tx) => {
        const dataSource = await this.dataSources.ensureCsvEodSource(tx);
        const importDate = new Date();

        const created = await tx.importBatch.create({
          data: {
            dataSourceId: dataSource.id,
            fileName,
            contentChecksum: checksum,
            status,
            acceptedCount,
            rejectedCount,
            importedAt: importDate,
          },
        });

        if (parsed.issues.length > 0) {
          await tx.importRowIssue.createMany({
            data: parsed.issues.map((issue) => ({
              importBatchId: created.id,
              rowNumber: issue.rowNumber,
              reason: issue.reason,
              rawSnippet: issue.rawSnippet,
            })),
          });
        }

        for (const row of parsed.accepted) {
          const instrument = await tx.instrument.upsert({
            where: { symbol: row.symbol },
            create: {
              symbol: row.symbol,
              name: row.name,
            },
            update:
              row.name !== undefined
                ? { name: row.name }
                : { symbol: row.symbol },
          });

          const sessionDate = sessionDateFromIso(row.sessionDate);

          await tx.priceBar.upsert({
            where: {
              instrumentId_sessionDate: {
                instrumentId: instrument.id,
                sessionDate,
              },
            },
            create: {
              instrumentId: instrument.id,
              sessionDate,
              close: new Prisma.Decimal(row.close),
              volume: row.volume,
              currency: row.currency,
              dataSourceId: dataSource.id,
              importBatchId: created.id,
              importDate,
            },
            update: {
              close: new Prisma.Decimal(row.close),
              volume: row.volume,
              currency: row.currency,
              dataSourceId: dataSource.id,
              importBatchId: created.id,
              importDate,
            },
          });
        }

        return tx.importBatch.findUniqueOrThrow({
          where: { id: created.id },
          include: {
            dataSource: { select: { code: true, category: true } },
            rowIssues: {
              select: { rowNumber: true, reason: true },
              orderBy: { rowNumber: 'asc' },
            },
          },
        });
      });

      this.logger.log(
        JSON.stringify({
          event: 'import.applied',
          batchId: batch.id,
          status: batch.status,
          accepted: batch.acceptedCount,
          rejected: batch.rejectedCount,
        }),
      );

      return this.toResult(batch, false);
    } catch (error) {
      if (isUniqueChecksumConflict(error)) {
        const raced = await this.findBatchByChecksum(checksum);
        if (raced) {
          this.logger.log(
            JSON.stringify({
              event: 'import.duplicate',
              batchId: raced.id,
              checksum,
            }),
          );
          return this.toResult(raced, true);
        }
      }
      throw error;
    }
  }

  private async findBatchByChecksum(
    checksum: string,
  ): Promise<BatchWithRelations | null> {
    return this.prisma.importBatch.findUnique({
      where: { contentChecksum: checksum },
      include: {
        dataSource: { select: { code: true, category: true } },
        rowIssues: {
          select: { rowNumber: true, reason: true },
          orderBy: { rowNumber: 'asc' },
        },
      },
    });
  }

  private toResult(
    batch: BatchWithRelations,
    alreadyProcessed: boolean,
  ): ImportBatchResult {
    return {
      id: batch.id,
      fileName: batch.fileName,
      contentChecksum: batch.contentChecksum,
      status: batch.status,
      acceptedCount: batch.acceptedCount,
      rejectedCount: batch.rejectedCount,
      importedAt: batch.importedAt,
      alreadyProcessed,
      dataSource: {
        code: batch.dataSource.code,
        category: batch.dataSource.category,
      },
      issues: batch.rowIssues.map((issue) => ({
        rowNumber: issue.rowNumber,
        reason: issue.reason,
      })),
    };
  }
}

function sha256Hex(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex');
}

function resolveBatchStatus(
  acceptedCount: number,
  rejectedCount: number,
): ImportBatchStatus {
  if (acceptedCount === 0) {
    return ImportBatchStatus.failed;
  }
  if (rejectedCount > 0) {
    return ImportBatchStatus.partial;
  }
  return ImportBatchStatus.applied;
}

function sessionDateFromIso(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, day!));
}

function isUniqueChecksumConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002' &&
    Array.isArray(error.meta?.target) &&
    error.meta.target.includes('contentChecksum')
  );
}
