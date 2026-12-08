import { Injectable } from '@nestjs/common';
import {
  DataCategory,
  type DataSource,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const CSV_EOD_SOURCE_CODE = 'csv_eod';
export const CSV_EOD_SOURCE_NAME = 'CSV end-of-day import';

@Injectable()
export class DataSourceService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureCsvEodSource(
    client: Pick<PrismaService, 'dataSource'> = this.prisma,
  ): Promise<DataSource> {
    return client.dataSource.upsert({
      where: { code: CSV_EOD_SOURCE_CODE },
      create: {
        code: CSV_EOD_SOURCE_CODE,
        name: CSV_EOD_SOURCE_NAME,
        category: DataCategory.imported,
      },
      update: {
        name: CSV_EOD_SOURCE_NAME,
        category: DataCategory.imported,
      },
    });
  }
}
