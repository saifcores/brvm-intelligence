import { computeFreshness } from './market-query.service.js';

describe('computeFreshness', () => {
  const now = new Date(Date.UTC(2026, 11, 8));

  it('marks same-day bars as current', () => {
    expect(computeFreshness(new Date(Date.UTC(2026, 11, 8)), now)).toBe(
      'current',
    );
  });

  it('marks recent bars as stale', () => {
    expect(computeFreshness(new Date(Date.UTC(2026, 11, 5)), now)).toBe(
      'stale',
    );
  });

  it('marks older bars as historical', () => {
    expect(computeFreshness(new Date(Date.UTC(2026, 10, 1)), now)).toBe(
      'historical',
    );
  });
});
