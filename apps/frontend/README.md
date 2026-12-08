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
  lib/              thème, auth mock, watchlist
  components/ui/    primitives du design system
  components/shell/ sidebar, top bar, mobile nav, Cmd/Ctrl+K
  pages/            auth, overview, market, companies, stubs
  mocks/            séance, cote, fiches sociétés
```

## Routes

| Chemin                                         | Rôle                                             |
| ---------------------------------------------- | ------------------------------------------------ |
| `/connexion`, `/inscription`                   | auth mock (hors shell)                           |
| `/onboarding/1..3`                             | niveau, capital, disclaimer                      |
| `/`                                            | Overview                                         |
| `/market`                                      | cote de séance + panneau valeur                  |
| `/companies`                                   | catalogue                                        |
| `/companies/:ticker/*`                         | fiche (apercu, etats, ratios, dividendes, notes) |
| `/portfolio`                                   | portefeuille simulé (achat/vente)                |
| `/academy`                                     | stub MVP                                         |
| `/dividends`, `/journal`, `/glossary`, `/data` | stubs                                            |
| `/settings`                                    | compte mock + variantes Overview                 |
| `/plus`                                        | menu mobile « Plus »                             |
| `/dev/components`                              | revue visuelle des composants                    |
| `/dev/health`                                  | health-check API                                 |

Auth mock : `localStorage` (`brvm.auth`, `brvm.onboarding`, `brvm.flags`).
Watchlist : `brvm.watchlist`. Portefeuille : `brvm.portfolio`.
N’importe quel e-mail + mot de passe ≥ 8 caractères fonctionne.

Thème : bouton dans la top bar, attribut `data-theme` sur `<html>`.
Palette de commandes : stub (`Ctrl/Cmd+K`).
