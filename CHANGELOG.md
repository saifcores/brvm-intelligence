# Journal des modifications

Le format s'inspire de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).
Le projet suit le [versionnage sémantique](https://semver.org/lang/fr/)
dès la première version publiée.

## [Non publié]

### Ajouté

- **M2 — Import et API Market Data :** schéma Prisma
  (`DataSource`, `Instrument`, `PriceBar`, `ImportBatch`,
  `ImportRowIssue`), parseur CSV EOD, import idempotent (checksum),
  endpoints `POST/GET /api/market/imports` et
  `GET /api/market/instruments` (+ prix), throttle/CORS/limite 10 Mo,
  pages Data et Market branchées sur l'API avec fallback démo
  explicite.
- ADR `docs/decisions/0002-market-csv-import.md` (format CSV,
  idempotence, catégories de données).
- Fondations exécutables : API NestJS, interface Vite React,
  PostgreSQL via Docker Compose et pipeline d'intégration.
- Documentation de cadrage du produit et du MVP.

### Modifié

- La stack cible passe de Spring Boot et Next.js à NestJS 12,
  Prisma 7 et Vite avec React.
- Licence propriétaire : tous droits réservés.
- Guide de contribution, code de conduite et politique de sécurité.
- Modèles d'issue et de pull request.
