# Interface BRVM Intelligence

Application Vite, React et TypeScript. Direction visuelle
« Calme patrimonial » (tokens, coquille, composants) d’après
`docs/design/brvm-intelligence/`.

## Commandes

Depuis ce dossier, avec Node.js 24 :

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

Le serveur de développement écoute sur `http://localhost:5173`. Il lit
les variables `VITE_*` dans le `.env` à la racine du dépôt et proxifie
`/api` vers `http://localhost:8080` lorsque `VITE_API_URL` est absent.

## Structure

```
src/
  styles/           tokens + global
  lib/              thème, auth, watchlist, portfolio, academy, journal, data
  components/ui/    primitives du design system
  components/shell/ sidebar, top bar, mobile nav, Cmd/Ctrl+K
  pages/            auth, overview, market, companies, academy, data…
  mocks/            séance, cote, fiches, Academy, dividendes, imports
```

## Routes

| Chemin                            | Rôle                                              |
| --------------------------------- | ------------------------------------------------- |
| `/connexion`, `/inscription`      | auth mock (hors shell)                            |
| `/onboarding/1..3`                | niveau, capital, disclaimer                       |
| `/`                               | Overview                                          |
| `/market`                         | cote de séance + panneau valeur                   |
| `/companies`                      | catalogue                                         |
| `/companies/:ticker/*`            | fiche (apercu, etats, ratios, dividendes, notes)  |
| `/portfolio`                      | portefeuille simulé (achat/vente)                 |
| `/academy`                        | hub niveaux / reprise / glossaire teaser          |
| `/academy/levels/:levelId`        | liste des leçons d’un niveau                      |
| `/academy/lessons/:lessonId`      | lecture de leçon                                  |
| `/academy/lessons/:lessonId/quiz` | quiz (Q / correction / résultat)                  |
| `/academy/exercises/:exerciseId`  | exercice pratique (PER Sonatel)                   |
| `/glossary`                       | glossaire A–Z + recherche                         |
| `/dividends`                      | calendrier détachements / paiements               |
| `/journal`                        | fil chronologique des décisions                   |
| `/journal/:entryId`               | édition / revue (`new` pour créer)                |
| `/data`                           | fraîcheur, calendrier, journal des imports        |
| `/data/import`                    | wizard BOC PDF / CSV (aperçu, anomalies, partiel) |
| `/settings`                       | compte mock + variantes Overview                  |
| `/plus`                           | menu mobile « Plus »                              |
| `/dev/components`                 | revue visuelle des composants                     |
| `/dev/health`                     | health-check API                                  |

Auth mock : `localStorage` (`brvm.auth`, `brvm.onboarding`, `brvm.flags`).
Watchlist : `brvm.watchlist`. Portefeuille : `brvm.portfolio`.
Academy : `brvm.academy`. Journal : `brvm.journal`.
Données / imports : `brvm.data`.
N’importe quel e-mail + mot de passe ≥ 8 caractères fonctionne.

Thème : bouton dans la top bar, attribut `data-theme` sur `<html>`.
Palette de commandes : stub (`Ctrl/Cmd+K`).
