import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  instrumentIdParamSchema,
  listPricesQuerySchema,
  type ListPricesQuery,
} from './dto/market.schemas.js';
import { MarketQueryService } from './market-query.service.js';

@Controller('market/instruments')
export class MarketInstrumentsController {
  constructor(private readonly queries: MarketQueryService) {}

  @Get()
  listInstruments() {
    return this.queries.listInstruments();
  }

  @Get(':id/prices')
  listPrices(
    @Param('id', { schema: instrumentIdParamSchema }) id: string,
    @Query({ schema: listPricesQuerySchema }) query: ListPricesQuery,
  ) {
    return this.queries.listPrices(id, {
      from: query.from,
      to: query.to,
    });
  }
}
