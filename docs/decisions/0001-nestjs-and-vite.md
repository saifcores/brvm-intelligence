# 0001. NestJS, Vite et Prisma 7

Date : 2026-12-08

## Contexte

Le cadrage initial visait un backend Java 21 avec Spring Boot et une
interface Next.js. Le dépôt ne contenait encore que la documentation.

## Décision

- Le backend est un monolithe modulaire NestJS 12, en ESM, testé avec
  Vitest. Les modules métier seront ajoutés quand leur fonctionnalité
  existera.
- L'authentification utilisera Passport et JWT dans le futur module
  `identity`. Elle n'est pas implémentée dans la fondation.
- Les imports de données seront des commandes ou des services Nest.
  Ils ne font pas partie de la fondation.
- La persistance est Prisma 7.10, la dernière version 7 stable, avec
  l'adaptateur PostgreSQL. Prisma 8 est encore une release candidate.
- L'interface est Vite 8, React 19 et TypeScript, générée par le
  template officiel `react-ts`.
- Node.js 24.15 ou plus récent est requis. Le CLI NestJS 12 refuse
  Node.js 20, et le npm livré avec Node.js 22.23 ne résout pas
  l'arbre de dépendances de Vitest.

## Conséquences

PostgreSQL reste la base locale, démarrée par Docker Compose. Redis et
OpenTelemetry restent hors de la fondation. Le premier endpoint est
`GET /api/health`.
