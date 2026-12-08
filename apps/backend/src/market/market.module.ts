import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { DataSourceService } from './data-source.service.js';
import { ImportService } from './import.service.js';
import { MarketImportsController } from './market-imports.controller.js';
import { MarketInstrumentsController } from './market-instruments.controller.js';
import { MarketQueryService } from './market-query.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [MarketImportsController, MarketInstrumentsController],
  providers: [ImportService, DataSourceService, MarketQueryService],
})
export class MarketModule {}
