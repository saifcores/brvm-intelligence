import { csvEodRowSchema } from './csv-row.schema.js';

export type AcceptedCsvEodRow = {
  rowNumber: number;
  symbol: string;
  name?: string;
  sessionDate: string;
  close: string;
  volume: bigint | null;
  currency: string;
};

export type CsvEodRowIssue = {
  rowNumber: number;
  reason: string;
  rawSnippet?: string;
};

export type CsvEodParseSuccess = {
  ok: true;
  accepted: AcceptedCsvEodRow[];
  issues: CsvEodRowIssue[];
};

export type CsvEodParseFailure = {
  ok: false;
  reason: string;
};

export type CsvEodParseResult = CsvEodParseSuccess | CsvEodParseFailure;

const REQUIRED_HEADERS = ['symbol', 'session_date', 'close'] as const;
const OPTIONAL_HEADERS = ['volume', 'currency', 'name'] as const;
const KNOWN_HEADERS = new Set<string>([
  ...REQUIRED_HEADERS,
  ...OPTIONAL_HEADERS,
]);

function decodeUtf8(buffer: Buffer): string | null {
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    return decoder.decode(buffer);
  } catch {
    return null;
  }
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      cells.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function formatZodIssues(
  error: { issues: { message: string; path: PropertyKey[] }[] },
): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
      return `${path}${issue.message}`;
    })
    .join('; ');
}

export function parseCsvEod(buffer: Buffer): CsvEodParseResult {
  const decoded = decodeUtf8(buffer);
  if (decoded === null) {
    return {
      ok: false,
      reason: 'CSV illisible : encodage UTF-8 invalide',
    };
  }

  const text = stripBom(decoded).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = text.split('\n');
  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }

  if (lines.length === 0) {
    return {
      ok: false,
      reason: "CSV illisible : ligne d'en-tête manquante",
    };
  }

  const headerCells = splitCsvLine(lines[0] ?? '').map((cell) =>
    cell.trim().toLowerCase(),
  );
  if (headerCells.length === 0 || headerCells.every((cell) => cell === '')) {
    return {
      ok: false,
      reason: "CSV illisible : ligne d'en-tête manquante",
    };
  }

  const headerIndex = new Map<string, number>();
  for (const [index, header] of headerCells.entries()) {
    if (!header) {
      continue;
    }
    if (!KNOWN_HEADERS.has(header)) {
      continue;
    }
    if (headerIndex.has(header)) {
      return {
        ok: false,
        reason: `En-tête CSV invalide : colonne en double « ${header} »`,
      };
    }
    headerIndex.set(header, index);
  }

  const missing = REQUIRED_HEADERS.filter(
    (header) => !headerIndex.has(header),
  );
  if (missing.length > 0) {
    return {
      ok: false,
      reason: `En-tête CSV invalide : colonne(s) obligatoire(s) manquante(s) ${missing.join(', ')}`,
    };
  }

  const accepted: AcceptedCsvEodRow[] = [];
  const issues: CsvEodRowIssue[] = [];

  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex] ?? '';
    if (line.trim() === '') {
      continue;
    }

    const rowNumber = lineIndex + 1;
    const cells = splitCsvLine(line);
    const raw: Record<string, string | undefined> = {};

    for (const header of KNOWN_HEADERS) {
      const index = headerIndex.get(header);
      if (index === undefined) {
        continue;
      }
      raw[header] = cells[index];
    }

    const parsed = csvEodRowSchema.safeParse(raw);
    if (!parsed.success) {
      issues.push({
        rowNumber,
        reason: formatZodIssues(parsed.error),
        rawSnippet: line.slice(0, 200),
      });
      continue;
    }

    const row = parsed.data;
    accepted.push({
      rowNumber,
      symbol: row.symbol,
      ...(row.name !== undefined ? { name: row.name } : {}),
      sessionDate: row.session_date,
      close: row.close,
      volume: row.volume ?? null,
      currency: row.currency,
    });
  }

  return { ok: true, accepted, issues };
}
