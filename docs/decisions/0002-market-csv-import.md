# 0002. Import CSV market data (M2)

Date : 2026-12-08

## Contexte

La fondation (ADR 0001) livrait NestJS, Vite et Prisma sans modèle
métier ni import. M2 doit charger des cours EOD de façon traçable et
alimenter Data / Market sans confondre mocks et données importées.

## Décision

- Import **CSV uniquement** (multipart ≤ 10 Mo), module Nest `market`,
  persistance Prisma sur PostgreSQL.
- Colonnes EOD et règles d’**idempotence** (checksum fichier + upsert
  par instrument/séance) sont figées pour M2.
- Catégories de données :
  `official | imported | calculated | fictive` ; l’import CSV produit
  du `imported` ; les mocks UI restent `fictive`.
- Pas d’auth JWT sur les endpoints market en M2 (usage local +
  throttling + CORS).

## Détail

Voir les ADR feature :

- `.aodlc/features/m2-market-data-import/adr/001-csv-format-and-idempotency.md`
- `.aodlc/features/m2-market-data-import/adr/002-data-categories.md`
- Design : `.aodlc/features/m2-market-data-import/design.md`

## Conséquences

Premier schéma Prisma métier ; API ` /api/market/* ` ; frontend Data et
Market branchés sur l’API avec fallback demo explicite.
