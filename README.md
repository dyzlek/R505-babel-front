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

| Fichier                      | Utilisé par     | `apiUrl`                                                   |
| ---------------------------- | --------------- | ---------------------------------------------------------- |
| `environment.development.ts` | `npm start`     | `http://localhost:8000/api/v1`                             |
| `environment.ts`             | `npm run build` | à remplacer par l'adresse publique avant une mise en ligne |

Côté serveur, le CORS doit autoriser `http://localhost:4200`.

## Lancer le projet

```bash
npm start            # http://localhost:4200, recompile à chaque enregistrement
```

Les pages qui lisent des données ont besoin de l'API Laravel (dépôt du back) lancée sur `http://localhost:8000`. Sans elle, la page de lecture affiche « Le serveur ne répond pas » et un bouton Réessayer.

Pour essayer : `http://localhost:4200/pages/0-w1-s1-v1:1` (la toute première page), ou une adresse collée dans le formulaire de l'accueil. Pour la recherche : `http://localhost:4200/recherche`, puis une phrase ; la page trouvée s'ouvre avec la phrase surlignée.

## Lancer les tests

```bash
npm test -- --watch=false   # Vitest, une seule passe
npm run build               # compilation de production, avec SSR (dist/babel)
npm run format:check        # le code est-il formaté ? (npm run format corrige)
```

La CI lance les trois à chaque pull request. Les fins de ligne sont en LF partout, même sous Windows (`.gitattributes`).

## Direction artistique

Un cahier quadrillé dessiné aux crayons de couleur, avec un trait qui « bouillonne » comme un dessin animé fait image par image. Tout est réglé dans `src/styles.css` :

- les couleurs et les polices dans `@theme` (`papier`, `graphite`, `crayon-rouge`…) ;
- les utilitaires maison : `quadrillage`, `hachures`, `trait`, `ligne-crayon`, `saisie`, `bouillon` ;
- les filtres SVG du trait qui bouillonne dans `src/app/ui/filtres-crayon/`.

Les polices (Caveat, Patrick Hand, licence OFL) viennent de paquets npm et sont servies par le site lui-même : aucune requête vers un site tiers. Si le système demande moins d'animations (`prefers-reduced-motion`), plus rien ne bouge.

## Types du contrat d'API

Le front suit le contrat commun v1.1.0, copié dans `docs/contrat/openapi.yaml`. Les types TypeScript en sont générés dans `src/app/http/contrat.ts` (à ne jamais modifier à la main) :

```bash
npm run contrat     # à relancer quand le contrat change, puis committer contrat.ts
```

Le générateur (openapi-typescript, version épinglée) passe par `npx` : il demande TypeScript 5 alors que le projet est en TypeScript 6, et le fichier généré étant commité, ni l'installation ni le build n'en ont besoin. Les noms courts (`PageLue`, `ReponseErreur`…) sont dans `src/app/http/schemas.ts`.

## Organisation du travail

- Une **issue** par chose à faire, une **branche** par issue (`feat/…`, `fix/…`, `docs/…`), fusionnée dans `main` par une **pull request** qui ferme l'issue (`Closes #n`).
- Messages de commit au format `type(portée): description` (`feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`).
- `main` doit toujours compiler et passer les tests.

## Comptes

Inscription sur `/inscription`, connexion sur `/connexion`, profil et déconnexion sur `/moi`. Les comptes de démonstration du back (`php artisan migrate:fresh --seed`, voir son README) marchent aussi.

- Le jeton est joint **seulement** aux requêtes vers notre API (`src/app/auth/intercepteurs.ts`, testé) ;
- un 401 sur une requête qui portait le jeton fait oublier la session et ramène à `/connexion?retour=…` ;
- la garde de `/moi` évite une page vide, mais c'est l'API qui protège les données.

Une fois connecté : « Garder cette page » sous chaque page lue, et la liste sur `/moi/marque-pages` (renommer, retirer, par lots de 20).

## Limites connues

- Pas encore de recherche sur le réseau ni de collections : la lecture, les pages voisines, le hasard, la recherche locale, les comptes et les marque-pages existent.
- Un marque-page vers une page d'une autre bibliothèque (M13) s'affiche dans la liste, mais sans lien : la lecture chez un pair viendra avec le réseau.
- Le jeton de session est gardé dans le `localStorage` (le contrat impose un jeton Bearer, pas un cookie) : un script injecté pourrait le lire. Angular échappe tout ce qu'il affiche et le code n'utilise jamais `innerHTML`.
- `/connexion`, `/inscription` et `/moi` sont rendues dans le navigateur seulement : le serveur ne voit pas le jeton.
- Le texte cherché voyage dans l'URL de la page trouvée (`?texte=`), pour que le lien se partage : moins de 7 Ko avec l'adresse, sous la limite courante des serveurs (8 Ko).
- Rendue par le serveur (SSR), une adresse refusée par l'API donne une page de statut HTTP 200 et non 404 : à régler avec le SSR des pages publiques (#11).
- `environment.ts` (production) pointe encore vers `localhost`.

## Quand Git m'a joué un tour

**18 décembre, PR #18 fusionnée dans la mauvaise branche.**

- _Ce que je voulais faire_ : la PR #18 (types du contrat) avait besoin de la PR #17 (`.prettierignore`). Sa branche partait donc de `chore/fins-de-ligne`, et la PR visait cette branche. Le plan : fusionner #17, supprimer sa branche, laisser GitHub repasser #18 sur `main`, puis fusionner #18.
- _Ce qui s'est passé_ : j'ai fusionné #17 sans cliquer sur « Delete branch ». GitHub n'a donc pas changé la cible de #18, que j'ai fusionnée dans `chore/fins-de-ligne`. Les types du contrat n'étaient pas dans `main`, et l'issue #3 est restée ouverte (`Closes #3` ne joue qu'à une fusion dans la branche principale).
- _Ce que j'ai fait_ : rien n'était perdu, les commits étaient sur `feat/types-contrat`. J'ai ouvert une nouvelle PR de cette branche vers `main`.
- _Ce qu'il aurait fallu faire_ : vérifier la branche cible (« base ») juste avant de cliquer sur « Merge », ou changer la cible de #18 vers `main` à la main (« Edit » à côté du titre). Pour que ça ne se reproduise pas : activer « Automatically delete head branches » dans les réglages du dépôt, qui supprime la branche à chaque fusion et repasse les PR qui en dépendent sur `main`.
