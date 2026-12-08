import { parseCsvEod } from './csv-eod.parser.js';

describe('parseCsvEod', () => {
  it('parses a valid UTF-8 CSV with all columns', () => {
    const csv = [
      'symbol,session_date,close,volume,currency,name',
      'SNTS,2026-12-05,18500.5,1200,XOF,Sonatel',
      'ETIT,2026-12-05,2400,50,XOF,Ecobank',
    ].join('\n');

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted).toHaveLength(2);
    expect(result.issues).toHaveLength(0);
    expect(result.accepted[0]).toEqual({
      rowNumber: 2,
      symbol: 'SNTS',
      name: 'Sonatel',
      sessionDate: '2026-12-05',
      close: '18500.5',
      volume: 1200n,
      currency: 'XOF',
    });
  });

  it('strips UTF-8 BOM and accepts CRLF line endings', () => {
    const csv = '\uFEFFsymbol,session_date,close\r\nSNTS,2026-12-05,100\r\n';

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted).toHaveLength(1);
    expect(result.accepted[0]?.symbol).toBe('SNTS');
    expect(result.accepted[0]?.close).toBe('100');
  });

  it('defaults currency to XOF when the column is absent', () => {
    const csv = [
      'symbol,session_date,close,volume',
      'SNTS,2026-12-05,18500,10',
    ].join('\n');

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted[0]?.currency).toBe('XOF');
    expect(result.accepted[0]?.volume).toBe(10n);
    expect(result.accepted[0]?.name).toBeUndefined();
  });

  it('keeps optional name when provided and omits it when empty', () => {
    const csv = [
      'symbol,session_date,close,name',
      'SNTS,2026-12-05,100,Sonatel',
      'ETIT,2026-12-05,200,',
    ].join('\n');

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted[0]?.name).toBe('Sonatel');
    expect(result.accepted[1]?.name).toBeUndefined();
  });

  it('collects invalid rows as issues and keeps valid ones', () => {
    const csv = [
      'symbol,session_date,close,volume',
      'SNTS,2026-12-05,18500,10',
      ',2026-12-05,100,1',
      'BAD,not-a-date,100,1',
      'ETIT,2026-12-05,not-a-number,1',
    ].join('\n');

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted).toHaveLength(1);
    expect(result.accepted[0]?.symbol).toBe('SNTS');
    expect(result.issues).toHaveLength(3);
    expect(result.issues.map((issue) => issue.rowNumber)).toEqual([3, 4, 5]);
    expect(result.issues.every((issue) => issue.reason.length > 0)).toBe(true);
  });

  it('rejects a buffer that is not readable UTF-8 text with a header', () => {
    const result = parseCsvEod(Buffer.from([0xff, 0xfe, 0x00, 0x01]));

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.reason).toMatch(/illisible|en-tête|utf/i);
  });

  it('rejects a CSV missing required headers', () => {
    const csv = 'ticker,date,price\nSNTS,2026-12-05,100\n';

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.reason).toMatch(/en-tête|colonne/i);
  });

  it('accepts header-only CSV with zero accepted rows', () => {
    const csv = 'symbol,session_date,close\n';

    const result = parseCsvEod(Buffer.from(csv, 'utf8'));

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.accepted).toHaveLength(0);
    expect(result.issues).toHaveLength(0);
  });
});
