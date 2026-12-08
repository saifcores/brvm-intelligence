# Plan: M2 — Import et API Market Data

Ordre : schema → domain/parser → persistence/import → API →
hardening/config → frontend client → Data/Market wiring → docs.

Chaque tâche ≈ ≤ 200 lignes de diff. Identifiants / chemins en anglais ;
commandes depuis la racine monorepo ou `apps/backend` / `apps/frontend`
comme indiqué.

---

- [x] **T1 — Schéma Prisma market + migration** | files:
  `apps/backend/prisma/schema.prisma`,
  `apps/backend/prisma/migrations/20261208154455_m2_market_data/migration.sql`
  (générée) | done when: `cd apps/backend && npx prisma validate` et
  `npx prisma migrate diff` / migrate deploy local OK ; modèles
  `DataSource`, `Instrument`, `PriceBar`, `ImportBatch`,
  `ImportRowIssue` présents | depends: – | AC: **AC-1**
  · *Done:* schéma + migration appliquée localement ; `prisma validate` OK ;
  client régénéré ; `npm test` health vert.

- [x] **T2 — Parseur CSV EOD + validation Zod** | files:
  `apps/backend/src/market/csv/csv-eod.parser.ts`,
  `apps/backend/src/market/csv/csv-eod.parser.spec.ts`,
  `apps/backend/src/market/csv/csv-row.schema.ts` | done when:
  `cd apps/backend && npm test -- src/market/csv/csv-eod.parser.spec.ts`
  couvre header OK, BOM/CRLF, défaut `XOF`, `name` optionnel, lignes
  invalides → issues (sans DB) | depends: T1 (types domaine alignés) |
  AC: **AC-2** (partie parse), **AC-5** (détection lignes), **AC-6**
  (illisible)
  · *Done:* 8 tests verts ; parseur maison + Zod, sans dépendance CSV.

- [x] **T3 — ImportService + idempotence / transactions** | files:
  `apps/backend/src/market/import.service.ts`,
  `apps/backend/src/market/import.service.spec.ts`,
  `apps/backend/src/market/data-source.service.ts` (seed `csv_eod`) |
  done when: `npm test -- src/market/import.service.spec.ts` — happy
  path, même checksum → déjà traité, upsert (instrument,sessionDate),
  partial + issues, 100 % invalide → `failed`, mock Prisma `$transaction`
  | depends: T1, T2 | AC: **AC-2**, **AC-3**, **AC-4**, **AC-5**,
  **AC-14** (cœur)
  · *Done:* 7 tests service verts ; checksum SHA-256, tx Prisma, P2002 race.

- [x] **T4 — Module + controllers REST market** | files:
  `apps/backend/src/market/market.module.ts`,
  `apps/backend/src/market/market-imports.controller.ts`,
  `apps/backend/src/market/market-instruments.controller.ts`,
  `apps/backend/src/market/dto/*.ts` (schemas Zod),
  `apps/backend/src/app.module.ts` (import `MarketModule`),
  `apps/backend/test/market.e2e-spec.ts` (optionnel léger) | done when:
  unit/e2e : `POST /api/market/imports` (multipart),
  `GET instruments`, `GET .../prices`, `GET imports` + `:id` ;
  `cd apps/backend && npm test` vert sur market | depends: T3 | AC:
  **AC-2**, **AC-7**, **AC-8**, **AC-9**, **AC-6** (via controller)
  · *Done:* MarketModule + REST + StandardSchemaValidationPipe ; 27 tests /
  build OK.

- [x] **T5 — Hardening : CORS env, throttle, limite 10 Mo** | files:
  `apps/backend/src/app.setup.ts`,
  `apps/backend/src/app.module.ts` (`ThrottlerModule`,
  `FRONTEND_ORIGIN` dans Zod config),
  `apps/backend/src/market/market-imports.controller.ts` (`@Throttle`,
  multer limits),
  `.env.example`,
  `apps/backend/src/market/market-imports.hardening.spec.ts` ou e2e |
  done when: tests 413/400 fichier mauvais, 429 spam (si fiable en
  unit), CORS lit `FRONTEND_ORIGIN` ; `npm test` OK | depends: T4 | AC:
  **AC-6**, **AC-10**
  · *Done:* throttle 5/min sur POST, multer 10 Mo, CORS via
  `FRONTEND_ORIGIN` ; 31 tests / build OK.

- [x] **T6 — Client API frontend market** | files:
  `apps/frontend/src/lib/api/client.ts`,
  `apps/frontend/src/lib/api/market.ts`,
  `apps/frontend/src/lib/api/market.test.ts` | done when:
  `cd apps/frontend && npm test -- src/lib/api/market.test.ts` (fetch
  mocké : import FormData, listes, erreurs) ; convention URL alignée
  `DevHealthPage` (`VITE_API_URL` + `/api/...`) | depends: T4
  (contrats stables) | AC: **AC-11**, **AC-12** (fondation client)
  · *Done:* client + 3 tests verts (Node 24).

- [x] **T7 — Wiring Data : import réel + journal + bandeau demo** |
  files: `apps/frontend/src/lib/data/DataContext.tsx`,
  `apps/frontend/src/lib/data/types.ts`,
  `apps/frontend/src/pages/data/ImportPage.tsx`,
  `apps/frontend/src/pages/data/DataPage.tsx`,
  `apps/frontend/src/pages/data/DataPage.test.tsx`,
  `apps/frontend/src/mocks/data.ts` (libellés demo uniquement) | done
  when: PDF désactivé/refusé ; POST CSV via client ; journal API ;
  fallback mocks + bandeau « demo / fictive » si API down ;
  `npm test -- src/pages/data` | depends: T6 | AC: **AC-11**,
  **AC-13**
  · *Done:* CSV-only upload API ; journal + bandeau demo ; tests verts.

- [x] **T8 — Wiring Market : instruments/prix API + provenance** |
  files: `apps/frontend/src/pages/market/MarketPage.tsx`,
  `apps/frontend/src/pages/market/MarketPanel.tsx`,
  `apps/frontend/src/pages/market/MarketPage.test.tsx`,
  évent. `apps/frontend/src/lib/market/map-api.ts` | done when: données
  API (pas seulement `mocks/companies.ts`) ; chips source + session +
  import/freshness ; aucun libellé « temps réel » ; fallback demo
  explicite ; `npm test -- src/pages/market` | depends: T6 | AC:
  **AC-12**, **AC-13**
  · *Done:* `useMarketData` + panel provenance ; tests verts.

- [x] **T9 — Docs ADR + notes commit / changelog** | files:
  `docs/decisions/0002-market-csv-import.md` (pointeur),
  `.aodlc/features/m2-market-data-import/adr/001-csv-format-and-idempotency.md`,
  `.aodlc/features/m2-market-data-import/adr/002-data-categories.md`,
  `CHANGELOG.md` (entrée Unreleased M2, si habitude repo) | done when:
  ADR lisible dans `docs/decisions/` ; détail CSV/idempotence/
  catégories dans feature adr/ ; revue manuelle AC-15 | depends: T1–T8
  (contenu figé) | AC: **AC-15**
  · *Done:* ADR déjà présents ; CHANGELOG mis à jour.

---

## Couverture AC (rappel)

| AC    | Tâches                                      |
| ----- | ------------------------------------------- |
| AC-1  | T1                                          |
| AC-2  | T2, T3, T4                                  |
| AC-3  | T3                                          |
| AC-4  | T3                                          |
| AC-5  | T2, T3                                      |
| AC-6  | T2, T4, T5                                  |
| AC-7  | T4                                          |
| AC-8  | T4                                          |
| AC-9  | T4                                          |
| AC-10 | T5                                          |
| AC-11 | T6, T7                                      |
| AC-12 | T6, T8                                      |
| AC-13 | T7, T8                                      |
| AC-14 | T3 (+ régression `npm test` market à T4/T5) |
| AC-15 | T9                                          |

## DAG (one-liner)

`T1 → T2 → T3 → T4 → T5` ; `T4 → T6 → (T7 ∥ T8)` ; `T1…T8 → T9`.
