# Spec: M2 — Import et API Market Data

## Problem & value

Aujourd’hui le backend NestJS n’a que `GET /api/health` et un schéma
Prisma vide (`apps/backend/prisma/schema.prisma`) ; Data/Market du
frontend consomment des mocks (`apps/frontend/src/mocks/data.ts`,
`companies.ts`) sans octets CSV ni Postgres. M2 doit permettre
d’importer un CSV EOD autorisé, le persister de façon traçable et
idempotente, exposer une API REST lisible, et brancher Data + Market
dessus — sans jamais présenter du fictif comme du réel.

## Users / actors

- **Opérateur local** : importe un CSV EOD via l’UI Data (auth JWT hors
  M2 ; accès local/dev seulement).
- **Apprenant / utilisateur UI** : consulte instruments et cours datés
  sur Market, avec provenance et fraîcheur visibles.
- **Système** : module Nest `market`, Prisma/Postgres (`compose.yaml`).

## User stories

1. En tant qu’opérateur, je dépose un CSV EOD ≤ 10 Mo pour charger
   instruments et barres de prix en base.
2. En tant qu’opérateur, je ré-importe le même fichier (même checksum)
   sans dupliquer les données.
3. En tant qu’utilisateur, je liste les instruments et l’historique de
   cours via l’API / pages Market alimentées par l’API.
4. En tant qu’utilisateur, je vois source, date d’import et statut —
   et je distingue clairement demo/mocks vs import réel.
5. En tant que développeur, j’ai un ADR (format CSV, idempotence,
   catégories official/imported/calculated/fictive).

## Acceptance criteria (Given/When/Then)

**AC-1 Schema** Given Postgres via Compose, When migrations M2
appliquées, Then existent `DataSource`, `Instrument`, `PriceBar`,
`ImportBatch`, `ImportRowIssue` (ou équivalents) avec instrument,
sessionDate, value, unit/currency, source, importDate, validation,
freshness.

**AC-2 Import happy path** Given CSV valide ≤ 10 Mo multipart, When
`POST /api/market/imports`, Then `ImportBatch` créé, instruments
upsertés, `PriceBar` par (instrument, sessionDate), réponse avec
counts (accepted/rejected) et id de batch.

**AC-3 Idempotency checksum** Given un fichier déjà importé (même
checksum), When POST import à nouveau, Then aucun nouveau batch
« applied » ni double `PriceBar` ; réponse indique déjà traité
(réutilise le batch existant).

**AC-4 Upsert session** Given même (instrument, sessionDate) avec
checksum différent et valeurs mises à jour, When import, Then la barre
est upsertée (1 ligne) et traçabilité batch conservée.

**AC-5 Partial invalid rows** Given CSV avec lignes valides +
invalides, When import, Then valides persistées ; invalides en
`ImportRowIssue` (ligne, motif) ; batch statut partiel ; HTTP succès
avec résumé (pas silence total).

**AC-6 Reject bad file** Given fichier > 10 Mo, non-CSV, ou illisible,
When POST import, Then 4xx, aucun `PriceBar` créé.

**AC-7 Read instruments** Given instruments en base, When
`GET /api/market/instruments`, Then liste JSON (symbole, nom, méta
minimale).

**AC-8 Read prices** Given barres pour un instrument, When
`GET /api/market/instruments/:id/prices` (filtres date optionnels),
Then barres ordonnées avec sessionDate, value, unit/currency, source,
importDate, validation/freshness.

**AC-9 Read imports** Given batches, When `GET /api/market/imports` et
`GET /api/market/imports/:id`, Then journal + détail (stats, issues).

**AC-10 Hardening** Given app démarrée, When requêtes hors
`FRONTEND_ORIGIN` ou body invalide ou spam POST import, Then CORS
restreint, validation globale, throttler sur POST import.

**AC-11 Frontend Data** Given API dispo, When pages
`apps/frontend/src/pages/data/*`, Then import réel + journal via API ;
mocks (`mocks/data.ts`) uniquement si DEV fallback / API down, avec
libellé explicite « demo / fictive ».

**AC-12 Frontend Market** Given instruments/prix en API, When
`MarketPage` / panel, Then données API (plus seulement
`mocks/companies.ts`) ; provenance/fraîcheur visibles ; pas de « temps
réel ».

**AC-13 Provenance UI** Given ImportBatch/DataSource, When Data ou
Market affiche un cours, Then source + date séance + date import (ou
freshness) ; jamais fictive présentée comme officielle.

**AC-14 Tests** Given suite backend, When `npm test` (market/import),
Then couvrent happy path, duplicate/checksum, partial invalid,
idempotence upsert.

**AC-15 ADR** Given M2 livré, When lecture `docs/decisions/`, Then ADR
documente colonnes CSV, règles idempotence, catégories de données.

## Edge cases

- CSV vide / header seul → batch rejeté ou 0 accepted + message clair.
- Symbole inconnu : créer Instrument minimal **ASSUMPTION:** oui (upsert
  par symbole) plutôt que rejeter toute la ligne.
- Devise absente → défaut **ASSUMPTION:** `XOF`.
- Concurrence deux POST même checksum → un seul batch appliqué.
- API down côté UI → fallback mocks + bandeau demo, pas d’échec silencieux.
- PDF choisi dans l’UI existante → **ASSUMPTION:** désactivé/refusé en
  M2 (CSV only).

## Non-functional requirements

- Usage personnel/local ; pas de secrets dans le dépôt.
- Import throttlé ; fichier max 10 Mo.
- Affichage financier honnête sur la provenance (NFR produit).
- Pas de JWT ; endpoints market ouverts en local **ASSUMPTION:** OK
  pour M2 derrière réseau local.

## Out of scope

JWT/Passport ; parse PDF BOC ; fondamentaux/ratios ; portfolio serveur ;
Redis ; OpenTelemetry ; deploy prod ; dividendes/journal APIs ;
cotations temps réel.

## Open questions (with default assumption)

1. **Colonnes CSV exactes ?** → ASSUMPTION: `symbol,session_date,close,volume,currency` (+ optionnel `name`) ; figé dans l’ADR.
2. **Auth sur POST import ?** → ASSUMPTION: aucune en M2 (réseau local) ; throttling suffit.
3. **Créer Instrument à la volée si symbole inconnu ?** → ASSUMPTION: oui, upsert minimal par symbole.
4. **Statut batch si 100 % lignes invalides ?** → ASSUMPTION: `failed`, 0 PriceBar.
5. **Base URL frontend API ?** → ASSUMPTION: env `VITE_API_URL` → `http://localhost:8080/api`.
