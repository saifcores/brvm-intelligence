# API BRVM Intelligence

API NestJS de la fondation. Elle expose `GET /api/health` et se connecte
à PostgreSQL via Prisma 7. Les modules métier ne sont pas encore créés.

## Commandes

Depuis ce dossier, avec Node.js 24 :

```bash
npm install
npm test
npm run build
npm run start:dev
```

Le fichier `.env` lu en priorité est celui de ce dossier, puis
`../../.env` à la racine du dépôt. L'API écoute sur `BACKEND_PORT`
(8080 par défaut).

`npm test` génère le client Prisma et ne contacte pas une base réelle.
