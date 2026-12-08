# ADR-001 (feature) — Format CSV EOD et idempotence d’import

Date : 2026-12-08  
Statut : Accepté (M2)  
Lié : `docs/decisions/0002-market-csv-import.md`

## Contexte

M2 doit importer des fichiers EOD de façon traçable, sans dupliquer les
barres de prix lorsqu’un opérateur rejoue le même fichier, tout en
permettant de corriger une séance via un fichier différent.

## Options

### Format CSV

1. **Colonnes figées**  
   `symbol,session_date,close,volume,currency` (+ `name` optionnel).
2. **Schéma souple** (mapping configurable / alias de colonnes).
3. **Alignement PDF BOC** (colonnes francophones variables) — hors
   scope M2 (PDF exclu).

### Idempotence

1. **Checksum contenu fichier** (SHA-256) unique sur `ImportBatch` +
   unique `(instrumentId, sessionDate)` sur `PriceBar`.
2. **Clé d’idempotence client** (header) — pas d’auth / UX opérateur
   simple en M2.
3. **Idempotence uniquement par (symbol, sessionDate)** sans checksum —
   rejouer le même fichier créerait quand même de nouveaux batches
   « applied ».

## Décision

- **Format** : option 1. Encodage UTF-8 ; dates `YYYY-MM-DD` ;
  nombres décimaux point ; `volume` entier optionnel ; `currency`
  défaut `XOF` si absent ; symbole inconnu → upsert `Instrument`
  minimal (`symbol`, `name` si fourni).
- **Idempotence** : option 1.
  - Même checksum → aucun nouveau batch appliqué ; réponse
    `alreadyProcessed: true` + batch existant.
  - Checksum différent, même `(instrument, sessionDate)` → upsert
    d’une seule `PriceBar` (valeurs + `importBatchId` / `importDate`
    mis à jour).
  - Concurrence : contrainte unique checksum ; le perdant relit le
    batch gagnant.

## Conséquences

- ADR public pointeur dans `docs/decisions/` ; détail ici.
- Parseur simple possible sans dépendance CSV tierce.
- Un changement de format (BOM métier, séparateur `;`) exigera une
  révision d’ADR et des fixtures de test.
- Les batches `failed`/`partial` restent liés au checksum : rejouer
  le **même** fichier ne réessaie pas automatiquement ; corriger le
  CSV change le checksum → nouvel import.
