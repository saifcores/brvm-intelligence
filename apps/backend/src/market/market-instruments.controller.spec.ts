import { Test } from '@nestjs/testing';
import { MarketInstrumentsController } from './market-instruments.controller.js';
import { MarketQueryService } from './market-query.service.js';

describe('MarketInstrumentsController', () => {
  const queries = {
    listInstruments: vi.fn(),
    listPrices: vi.fn(),
  };

  async function createController(): Promise<MarketInstrumentsController> {
    const moduleRef = await Test.createTestingModule({
      controllers: [MarketInstrumentsController],
      providers: [{ provide: MarketQueryService, useValue: queries }],
    }).compile();

    return moduleRef.get(MarketInstrumentsController);
  }

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists instruments', async () => {
    const controller = await createController();
    queries.listInstruments.mockResolvedValue([
      { id: 'inst_1', symbol: 'SNTS', name: 'Sonatel', createdAt: '2026-01-01T00:00:00.000Z' },
    ]);

    await expect(controller.listInstruments()).resolves.toEqual([
      {
        id: 'inst_1',
        symbol: 'SNTS',
        name: 'Sonatel',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
  });

  it('lists prices for an instrument', async () => {
    const controller = await createController();
    queries.listPrices.mockResolvedValue({
      instrument: { id: 'inst_1', symbol: 'SNTS', name: 'Sonatel' },
      bars: [],
    });

    await expect(
      controller.listPrices('inst_1', { from: '2026-01-01', to: '2026-12-31' }),
    ).resolves.toEqual({
      instrument: { id: 'inst_1', symbol: 'SNTS', name: 'Sonatel' },
      bars: [],
    });
    expect(queries.listPrices).toHaveBeenCalledWith('inst_1', {
      from: '2026-01-01',
      to: '2026-12-31',
    });
  });
});
