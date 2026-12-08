# ADR-002 (feature) — Catégories de données

Date : 2026-12-08  
Statut : Accepté (M2)  
Lié : `docs/decisions/0002-market-csv-import.md`, README « Données
financières »

## Contexte

Le produit impose la transparence des données : ne jamais présenter une
donnée fictive comme officielle, ni une clôture datée comme du temps
réel. M2 introduit la persistance réelle et doit classer la provenance.

## Options

1. **Enum Prisma `DataCategory`** :
   `official | imported | calculated | fictive`, portée par
   `DataSource` (et exposée sur chaque barre lue).
2. **Booléen `isOfficial`** — trop pauvre pour calculated/fictive.
3. **Catégorie libre string** — risque de dérive sans contrainte.

## Décision

Option 1.

| Catégorie | Usage M2 |
| --- | --- |
| `official` | Réservé (ex. flux BRVM futurs) — non produit par l’import CSV M2. |
| `imported` | Source `csv_eod` après `POST /market/imports`. |
| `calculated` | Hors M2 (ratios, agrégats). |
| `fictive` | Mocks frontend / fallback DEV uniquement ; bandeau « demo / fictive ». |

`PriceBar` lit sa source via `dataSourceId` ; l’API prices renvoie
`source.category`. La UI Market/Data affiche source + `sessionDate` +
`importDate` (ou freshness dérivée).

## Conséquences

- Seed `DataSource(code=csv_eod, category=imported)`.
- Pas de promotion silencieuse `imported` → `official` en M2.
- Tests UI doivent vérifier l’absence de confusion demo ↔ importé.
