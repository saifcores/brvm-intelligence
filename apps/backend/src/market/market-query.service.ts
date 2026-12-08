import { Injectable, NotFoundException } from '@nestjs/common';
import type { DataCategory } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export type Freshness = 'current' | 'stale' | 'historical';

@Injectable()
export class MarketQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async listImports(limit: number) {
    const batches = await this.prisma.importBatch.findMany({
      orderBy: { importedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        fileName: true,
        status: true,
        acceptedCount: true,
        rejectedCount: true,
        importedAt: true,
        contentChecksum: true,
      },
    });

    return batches.map((batch) => ({
      id: batch.id,
      fileName: batch.fileName,
      status: batch.status,
      acceptedCount: batch.acceptedCount,
      rejectedCount: batch.rejectedCount,
      importedAt: batch.importedAt.toISOString(),
      contentChecksumShort: batch.contentChecksum.slice(0, 12),
    }));
  }

  async getImport(id: string) {
    const batch = await this.prisma.importBatch.findUnique({
      where: { id },
      include: {
        dataSource: { select: { code: true, category: true } },
        rowIssues: {
          select: { rowNumber: true, reason: true },
          orderBy: { rowNumber: 'asc' },
        },
      },
    });

    if (!batch) {
      throw new NotFoundException(`Import batch ${id} not found`);
    }

    return {
      id: batch.id,
      fileName: batch.fileName,
      contentChecksum: batch.contentChecksum,
      status: batch.status,
      acceptedCount: batch.acceptedCount,
      rejectedCount: batch.rejectedCount,
      importedAt: batch.importedAt.toISOString(),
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

  async listInstruments() {
    const instruments = await this.prisma.instrument.findMany({
      orderBy: { symbol: 'asc' },
      select: {
        id: true,
        symbol: true,
        name: true,
        createdAt: true,
      },
    });

    return instruments.map((instrument) => ({
      id: instrument.id,
      symbol: instrument.symbol,
      name: instrument.name,
      createdAt: instrument.createdAt.toISOString(),
    }));
  }

  async listPrices(
    instrumentId: string,
    range: { from?: string; to?: string },
  ) {
    const instrument = await this.prisma.instrument.findUnique({
      where: { id: instrumentId },
      select: { id: true, symbol: true, name: true },
    });

    if (!instrument) {
      throw new NotFoundException(`Instrument ${instrumentId} not found`);
    }

    const bars = await this.prisma.priceBar.findMany({
      where: {
        instrumentId,
        ...(range.from || range.to
          ? {
              sessionDate: {
                ...(range.from
                  ? { gte: sessionDateFromIso(range.from) }
                  : {}),
                ...(range.to ? { lte: sessionDateFromIso(range.to) } : {}),
              },
            }
          : {}),
      },
      orderBy: { sessionDate: 'asc' },
      include: {
        dataSource: { select: { code: true, category: true } },
      },
    });

    return {
      instrument: {
        id: instrument.id,
        symbol: instrument.symbol,
        name: instrument.name,
      },
      bars: bars.map((bar) => ({
        sessionDate: toIsoDate(bar.sessionDate),
        close: bar.close.toString(),
        volume: bar.volume === null ? null : bar.volume.toString(),
        currency: bar.currency,
        source: {
          code: bar.dataSource.code,
          category: bar.dataSource.category as DataCategory,
        },
        importDate: bar.importDate.toISOString(),
        validationStatus: bar.validationStatus,
        freshness: computeFreshness(bar.sessionDate),
      })),
    };
  }
}

function sessionDateFromIso(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(year!, month! - 1, day!));
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function computeFreshness(sessionDate: Date, now = new Date()): Freshness {
  const sessionUtc = Date.UTC(
    sessionDate.getUTCFullYear(),
    sessionDate.getUTCMonth(),
    sessionDate.getUTCDate(),
  );
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const dayMs = 24 * 60 * 60 * 1000;
  const ageDays = Math.floor((todayUtc - sessionUtc) / dayMs);

  if (ageDays <= 0) {
    return 'current';
  }
  if (ageDays <= 7) {
    return 'stale';
  }
  return 'historical';
}
