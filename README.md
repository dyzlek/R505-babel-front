# Bibliothèque de Babel : l'application web

Le front Angular de ma bibliothèque du réseau Babel (BUT MMI 3, R5.05, IUT de Béziers). Il lit des pages, cherche un texte ici ou sur tout le réseau, et donne aux membres leurs marque-pages, collections et annotations, en ne parlant qu'à l'API de ma bibliothèque.

Le serveur (Laravel, R5.06) est dans un autre dépôt : [dyzlek/R506-babel](https://github.com/dyzlek/R506-babel). Le front suit le **contrat d'API commun v1.1.0** (`docs/contrat/openapi.yaml` du dépôt du serveur).

## Prérequis

- Node.js **24.15 ou plus** (ou 22.22 ou plus), avec npm : `node -v`
- Le serveur Babel lancé en local sur `http://localhost:8000` (voir le README de R506-babel), pour que les pages affichent des données

## Installation

```bash
git clone https://github.com/dyzlek/R505-babel-front.git
cd R505-babel-front
npm ci
```

## Variables d'environnement

Pas de fichier `.env` : tout ce qui est dans le front part dans le navigateur, donc **aucun secret ici**. Le seul réglage est l'adresse de l'API, dans `src/environments/` :

| Fichier | Utilisé par | `apiUrl` |
|---|---|---|
| `environment.development.ts` | `npm start` | `http://localhost:8000/api/v1` |
| `environment.ts` | `npm run build` | à remplacer par l'adresse publique avant une mise en ligne |

Côté serveur, le CORS doit autoriser `http://localhost:4200`.

## Lancer le projet

```bash
npm start            # http://localhost:4200, recompile à chaque enregistrement
```

## Lancer les tests

```bash
npm test -- --watch=false   # Vitest, une seule passe
npm run build               # compilation de production, avec SSR (dist/babel)
```

## Organisation du travail

- Une **issue** par chose à faire, une **branche** par issue (`feat/…`, `fix/…`, `docs/…`), fusionnée dans `main` par une **pull request** qui ferme l'issue (`Closes #n`).
- Messages de commit au format `type(portée): description` (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`).
- `main` doit toujours compiler et passer les tests.

## Limites connues

- Seul le socle existe : la page d'accueil affiche un titre, aucun écran n'appelle encore l'API.
- `environment.ts` (production) pointe encore vers `localhost`.
