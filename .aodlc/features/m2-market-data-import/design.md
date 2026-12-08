# Design: M2 — Import et API Market Data

## Overview

M2 ajoute le module Nest `market` : import CSV EOD multipart
(≤ 10 Mo), persistance Prisma/Postgres traçable et idempotente, API
REST de lecture, et branchement des pages Data + Market (mocks
uniquement en fallback DEV explicite).

```mermaid
flowchart LR
  UI["Frontend Data / Market"]
  API["Nest market module"]
  DB[(PostgreSQL)]
  UI -->|"multipart / JSON"| API
  API --> DB
```

Séquence d’import (happy path + échecs) :

```mermaid
sequenceDiagram
  actor Op as Opérateur
  participant C as MarketImportsController
  participant S as ImportService
  participant P as CsvParser
  participant DB as Prisma/Postgres

  Op->>C: POST /api/market/imports (multipart file)
  alt fichier > 10 Mo / non-CSV / illisible
    C-->>Op: 4xx + error body (aucun PriceBar)
  else fichier OK
    C->>S: importFile(buffer, fileName)
    S->>S: SHA-256 checksum
    S->>DB: find ImportBatch by contentChecksum
    alt batch déjà applied/partial/failed terminal
      S-->>C: existing batch + alreadyProcessed=true
      C-->>Op: 200 + batch existant
    else nouveau checksum
      S->>P: parse + validate rows
      P-->>S: accepted[] + issues[]
      alt 0 accepted et issues
        S->>DB: tx InsertBatch failed + ImportRowIssue
        S-->>C: batch failed
        C-->>Op: 200/201 + counts (0 accepted)
      else au moins 1 accepted
        S->>DB: tx upsert Instruments, upsert PriceBars,<br/>InsertBatch, ImportRowIssue
        Note over DB: unique (instrumentId, sessionDate)<br/>unique contentChecksum
        alt race même checksum
          DB-->>S: unique violation → recharger batch
          S-->>C: alreadyProcessed=true
        end
        C-->>Op: 201 + counts + batchId
      end
    end
  end
```

## Components & responsibilities

### Backend (`apps/backend`)

| Composant | Rôle |
| --- | --- |
| `MarketModule` | Miroir de `HealthModule` : importe `PrismaModule`, enregistre controllers/services. |
| `MarketImportsController` | `POST /market/imports`, `GET /market/imports`, `GET /market/imports/:id`. Multipart, throttle, validation Zod. |
| `MarketInstrumentsController` | `GET /market/instruments`, `GET /market/instruments/:id/prices`. |
| `ImportService` | Checksum, idempotence, orchestration transactionnelle, mapping DTO. |
| `CsvEodParser` | Parse UTF-8 CSV, validation ligne (Zod), défauts `XOF` / `name`. |
| `InstrumentRepository` / `PriceBarRepository` (ou méthodes Prisma dans services) | Upsert par `symbol` et `(instrumentId, sessionDate)`. |
| `DataSourceService` | Seed/get de la source `csv_eod` (catégorie `imported`). |
| `configureApp` + `AppModule` | `FRONTEND_ORIGIN`, ThrottlerModule, `MarketModule`, validation Standard Schema. |
| Logger Nest | Logs structurés : checksum, batchId, counts, motif rejet fichier. |

### Frontend (`apps/frontend`)

| Composant | Rôle |
| --- | --- |
| `lib/api/client.ts` | Base URL (`VITE_API_URL` ou proxy `/api`), erreurs typées. |
| `lib/api/market.ts` | `postImport`, `listInstruments`, `listPrices`, `listImports`, `getImport`. |
| `lib/data/*` | Journal d’imports depuis API ; seed localStorage uniquement en fallback. |
| `pages/data/ImportPage` | CSV only (PDF désactivé) ; upload réel ; bandeau demo si fallback. |
| `pages/data/DataPage` | Journal via API ; provenance visible. |
| `pages/market/MarketPage` + `MarketPanel` | Instruments/prix API ; `ProvenanceChip` / `FreshnessBadge` ; pas de « temps réel ». |
| `mocks/data.ts`, `mocks/companies.ts` | Conservés pour DEV fallback + libellé « demo / fictive ». |

### Dépendances nouvelles (justifiées)

| Package | Pourquoi |
| --- | --- |
| `@nestjs/throttler` | First-party Nest (AGENTS.md) ; AC-10 spam POST. |
| `@types/multer` (dev) | Types pour `FileInterceptor` déjà fourni via `@nestjs/platform-express`. |

Pas de lib CSV externe : format EOD figé, parseur maison + Zod suffisent.
Pas de JWT, Redis, OTel (hors scope).

## Data model / migrations

Fichier : `apps/backend/prisma/schema.prisma` + migration
`prisma/migrations/<ts>_m2_market_data/`.

```prisma
enum DataCategory {
  official
  imported
  calculated
  fictive
}

enum ImportBatchStatus {
  applied   // 100 % lignes acceptées
  partial   // mix accepted + rejected
  failed    // 0 PriceBar (fichier OK mais 0 ligne valide, ou rejet métier)
}

enum PriceValidationStatus {
  valid
}

model DataSource {
  id        String       @id @default(cuid())
  code      String       @unique // "csv_eod"
  name      String
  category  DataCategory @default(imported)
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt
  batches   ImportBatch[]
  priceBars PriceBar[]
}

model Instrument {
  id        String     @id @default(cuid())
  symbol    String     @unique
  name      String?
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt
  priceBars PriceBar[]
}

model ImportBatch {
  id              String            @id @default(cuid())
  dataSourceId    String
  dataSource      DataSource        @relation(fields: [dataSourceId], references: [id])
  fileName        String
  contentChecksum String            @unique // SHA-256 hex lowercase
  status          ImportBatchStatus
  acceptedCount   Int
  rejectedCount   Int
  importedAt      DateTime          @default(now())
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
  rowIssues       ImportRowIssue[]
  priceBars       PriceBar[]
}

model ImportRowIssue {
  id            String      @id @default(cuid())
  importBatchId String
  importBatch   ImportBatch @relation(fields: [importBatchId], references: [id], onDelete: Cascade)
  rowNumber     Int
  reason        String
  rawSnippet    String?
  createdAt     DateTime    @default(now())

  @@index([importBatchId])
}

model PriceBar {
  id                 String                @id @default(cuid())
  instrumentId       String
  instrument         Instrument            @relation(fields: [instrumentId], references: [id])
  sessionDate        DateTime              @db.Date
  close              Decimal               @db.Decimal(18, 4)
  volume             BigInt?
  currency           String                @default("XOF")
  dataSourceId       String
  dataSource         DataSource            @relation(fields: [dataSourceId], references: [id])
  importBatchId      String
  importBatch        ImportBatch           @relation(fields: [importBatchId], references: [id])
  importDate         DateTime
  validationStatus   PriceValidationStatus @default(valid)
  createdAt          DateTime              @default(now())
  updatedAt          DateTime              @updatedAt

  @@unique([instrumentId, sessionDate])
  @@index([sessionDate])
  @@index([importBatchId])
}
```

**Seed runtime** : au premier import (ou `onModuleInit`), upsert
`DataSource(code=csv_eod, category=imported)`.

**Rollback** : `npx prisma migrate resolve` / down manuelle = drop des
5 tables + enums dans une migration inverse documentée dans le plan
de release ; en local `prisma migrate reset` acceptable.

**Freshness** : non stockée ; calculée à la lecture
(`sessionDate` vs « aujourd’hui » UTC → `current` / `stale` /
`historical`) pour AC-8 / AC-13.

## Contracts (API, events)

Préfixe global existant : `/api`. Pas d’événements bus (hors scope).

### Corps d’erreur commun

Aligné Nest HTTP exception filter :

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "CSV unreadable or missing required header",
  "code": "IMPORT_FILE_REJECTED"
}
```

- `message` : string ou string[]
- `code` : optionnel machine-readable (custom filter ou extension
  `HttpException` getResponse)

### `POST /api/market/imports`

- **Auth** : aucune (M2 local)
- **Body** : `multipart/form-data`, champ `file` (obligatoire)
- **Limites** : 10 Mo ; extension/MIME CSV (`.csv`, `text/csv`,
  `application/vnd.ms-excel` toléré si nom `.csv`)
- **Throttle** : ex. 5 req / 60 s (clé IP)

| Cas | Status | Corps |
| --- | --- | --- |
| Nouveau batch applied/partial/failed (lignes parsées) | `201` | `ImportBatchResponse` |
| Même checksum déjà connu | `200` | même shape + `alreadyProcessed: true` |
| > 10 Mo | `413` | `IMPORT_FILE_TOO_LARGE` |
| Non-CSV / header invalide / buffer illisible | `400` | `IMPORT_FILE_REJECTED` |
| Champ `file` absent | `400` | validation |
| Spam | `429` | Nest throttler |

`ImportBatchResponse` (sketch) :

```ts
{
  id: string
  fileName: string
  contentChecksum: string
  status: 'applied' | 'partial' | 'failed'
  acceptedCount: number
  rejectedCount: number
  importedAt: string // ISO
  alreadyProcessed: boolean
  dataSource: { code: string; category: 'imported' }
  issues?: { rowNumber: number; reason: string }[] // détail GET ; résumé court OK en POST
}
```

CSV vide / header seul → batch `failed`, `acceptedCount=0`, message
clair (HTTP 201 ou 200 selon nouveau vs checksum) — pas de silence.

### `GET /api/market/imports`

Liste paginée simple (défaut limit 50) : id, fileName, status, counts,
importedAt, checksum court.

### `GET /api/market/imports/:id`

Détail + `issues[]` + stats. `404` si absent.

### `GET /api/market/instruments`

```ts
[{ id, symbol, name, createdAt }]
```

### `GET /api/market/instruments/:id/prices?from=&to=`

- `from` / `to` : dates ISO `YYYY-MM-DD` optionnelles (Zod)
- Ordre : `sessionDate` ASC
- `404` si instrument inconnu

```ts
{
  instrument: { id, symbol, name },
  bars: [{
    sessionDate: string
    close: string // decimal sérialisé
    volume: string | null
    currency: string
    source: { code: string; category: DataCategory }
    importDate: string
    validationStatus: 'valid'
    freshness: 'current' | 'stale' | 'historical'
  }]
}
```

## Security & failure handling

| Contrôle | Implémentation |
| --- | --- |
| CORS | `FRONTEND_ORIGIN` (env, défaut `http://localhost:5173`) dans `configureApp` ; plus de hardcode seul. |
| Taille fichier | Multer `limits.fileSize = 10 * 1024 * 1024` + garde explicite. |
| Type fichier | Filtre mimetype/extension ; PDF → 400. |
| Throttle | `@nestjs/throttler` sur `POST imports` uniquement (reads libres en local). |
| Validation | Zod / Standard Schema sur query params ; parseur CSV ligne à ligne. |
| Auth | Aucune (assumptions spec) ; documenté comme risque local-only. |
| Secrets | Aucun secret nouveau ; `.env.example` + `FRONTEND_ORIGIN`. |
| Transactions | Une `prisma.$transaction` pour batch + issues + upserts ; échec → rollback total des écritures de ce run. |
| Concurrence checksum | `@@unique(contentChecksum)` : le second POST perd la course, catch `P2002`, relit le batch existant → `alreadyProcessed`. |
| Upsert barre | `@@unique([instrumentId, sessionDate])` + `upsert` ; `importBatchId` / `importDate` mis à jour (traçabilité dernier batch gagnant). |

**Idempotence** : voir ADR feature
`adr/001-csv-format-and-idempotency.md`.

## Observability

Sans OTel (hors scope) :

- `Logger` Nest sur `ImportService` :
  - `import.start` { fileName, bytes, checksum }
  - `import.duplicate` { batchId, checksum }
  - `import.applied` { batchId, status, accepted, rejected }
  - `import.rejected_file` { reason, fileName }
- Pas de métriques Prometheus en M2.
- Health inchangé (`GET /api/health`).

## Decisions (mini-ADRs)

Détails complets dans
`.aodlc/features/m2-market-data-import/adr/`. Pointeur public :
`docs/decisions/0002-market-csv-import.md`.

1. **Format CSV figé** — colonnes
   `symbol,session_date,close,volume,currency` (+ `name` optionnel) ;
   devise défaut `XOF` ; symboles inconnus → upsert Instrument.
2. **Idempotence** — checksum SHA-256 fichier + unique
   `(instrumentId, sessionDate)` ; re-POST même fichier = batch
   existant ; checksum différent = upsert valeurs.
3. **Pas d’auth M2** — throttle + CORS + limite taille suffisent en
   local.
4. **Catégories** — `official | imported | calculated | fictive` ;
   CSV EOD → `imported` ; mocks UI → `fictive` (jamais présentés comme
   officiels).
5. **Freshness calculée** — évite colonnes dérivées à synchroniser.

## AC → implementation → test mapping

| AC | Implémentation | Test |
| --- | --- | --- |
| AC-1 Schema | Migration Prisma 5 modèles + enums | `prisma migrate deploy` + smoke schema / test qui query les modèles |
| AC-2 Happy path | `ImportService` + `POST /imports` | unit parser + service ; e2e POST CSV → 201 + counts |
| AC-3 Idempotency checksum | unique checksum + early return | test double POST même buffer → 200 `alreadyProcessed`, 1 batch, N bars |
| AC-4 Upsert session | `PriceBar` upsert unique pair | import A puis B (checksum ≠) même symbole/date → 1 barre, valeurs B |
| AC-5 Partial rows | issues + status `partial` | CSV mixte → bars + `ImportRowIssue` + 201 |
| AC-6 Reject bad file | multer + guard | >10Mo / `.pdf` / garbage → 4xx, 0 PriceBar |
| AC-7 Instruments | `GET /instruments` | e2e/unit liste après import |
| AC-8 Prices | `GET .../prices` + freshness | filtres from/to, ordre, meta source/importDate |
| AC-9 Imports journal | `GET /imports`, `GET /imports/:id` | liste + détail issues |
| AC-10 Hardening | CORS env, Zod, Throttler | e2e origin refusée (si testable) ; 429 ; query invalide 400 |
| AC-11 Frontend Data | client + ImportPage/DataPage | tests UI : appel API mocké ; bandeau demo si fallback |
| AC-12 Frontend Market | MarketPage API | plus seulement companies mock ; badge non « temps réel » |
| AC-13 Provenance UI | chips source + dates | assert libellés importés vs « demo / fictive » |
| AC-14 Tests backend | suite market/import | `npm test` couvre happy, duplicate, partial, upsert |
| AC-15 ADR | `docs/decisions/0002-…` + adr feature | revue doc (pas de code) |

## Risks

1. **Endpoints ouverts sans JWT** — acceptable local ; risque si bind
   hors localhost (mitigation : doc + throttle + CORS strict).
2. **Course checksum** — unique DB + catch P2002 ; à tester sous
   double POST parallèle.
3. **Market UI riche vs API minimale** — sparkline / secteur / pays
   absents de M2 → UI Market doit dégrader (liste + historique close)
   sans inventer des fondamentaux.
4. **CSV « maison »** — guillemets/BOM/CRLF : prévoir BOM strip +
   tests ; si trop fragile, introduire `csv-parse` en follow-up.
5. **VITE_API_URL** — README/example parfois sans `/api` ; client doit
   joindre le préfixe comme `DevHealthPage` (`${base}/api/...`) ou
   documenter une seule convention (retenue : base host, paths avec
   `/api` côté client, cohérent health actuel).
