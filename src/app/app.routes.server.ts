import { RenderMode, ServerRoute } from '@angular/ssr';

// Comment le serveur rend chaque route (SSR)
export const serverRoutes: ServerRoute[] = [
  // L'accueil ne change jamais : on le fabrique une fois, à la compilation
  { path: '', renderMode: RenderMode.Prerender },
  // Le formulaire de recherche ne dépend de rien : fabriqué à la compilation, lui aussi
  { path: 'recherche', renderMode: RenderMode.Prerender },
  // Une page de la bibliothèque : il y en a trop pour les fabriquer à l'avance
  { path: 'pages/:adresse', renderMode: RenderMode.Server },
  // Une adresse inconnue : rendue à la demande, avec un vrai statut 404 pour les robots
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
