import { RenderMode, ServerRoute } from '@angular/ssr';

// Comment le serveur rend chaque route (SSR)
export const serverRoutes: ServerRoute[] = [
  // L'accueil ne change jamais : on le fabrique une fois, à la compilation
  { path: '', renderMode: RenderMode.Prerender },
  // Le formulaire de recherche ne dépend de rien : fabriqué à la compilation, lui aussi
  { path: 'recherche', renderMode: RenderMode.Prerender },
  // Les pages de compte dépendent du jeton, rangé dans le navigateur : le serveur ne le voit pas
  // et prendrait tout le monde pour un visiteur (la garde de /moi renverrait vers /connexion).
  // Rendues seulement dans le navigateur ; de toute façon, rien à y indexer.
  { path: 'connexion', renderMode: RenderMode.Client },
  { path: 'inscription', renderMode: RenderMode.Client },
  { path: 'moi', renderMode: RenderMode.Client },
  { path: 'moi/marque-pages', renderMode: RenderMode.Client },
  // Une page de la bibliothèque : il y en a trop pour les fabriquer à l'avance
  { path: 'pages/:adresse', renderMode: RenderMode.Server },
  // Une adresse inconnue : rendue à la demande, avec un vrai statut 404 pour les robots
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
