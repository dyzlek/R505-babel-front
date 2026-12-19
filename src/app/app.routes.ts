import { Routes } from '@angular/router';
import { Accueil } from './accueil/accueil';
import { membreConnecte, visiteur } from './auth/gardes';

// Le routeur essaie les routes dans l'ordre : les routes fixes d'abord, '**' toujours en dernier
export const routes: Routes = [
  { path: '', component: Accueil, title: 'La Bibliothèque de Babel' },
  {
    path: 'recherche',
    loadComponent: () => import('./recherche/recherche').then((m) => m.Recherche),
    title: 'Chercher un texte · Babel',
  },
  {
    path: 'connexion',
    canActivate: [visiteur],
    loadComponent: () => import('./auth/connexion').then((m) => m.Connexion),
    title: 'Connexion · Babel',
  },
  {
    path: 'inscription',
    canActivate: [visiteur],
    loadComponent: () => import('./auth/inscription').then((m) => m.Inscription),
    title: 'Créer un compte · Babel',
  },
  {
    // Route plus précise avant 'moi' : les deux sont fixes, mais l'ordre se lit mieux ainsi
    path: 'moi/marque-pages',
    canActivate: [membreConnecte],
    loadComponent: () => import('./marque-pages/mes-marque-pages').then((m) => m.MesMarquePages),
    title: 'Mes marque-pages · Babel',
  },
  {
    // Réservée aux membres : la garde renvoie un visiteur vers /connexion?retour=/moi
    path: 'moi',
    canActivate: [membreConnecte],
    loadComponent: () => import('./compte/profil').then((m) => m.Profil),
    title: 'Mon compte · Babel',
  },
  {
    // L'adresse est un paramètre : /pages/0-w1-s1-v1:1. Chargée à part, comme toute page secondaire.
    path: 'pages/:adresse',
    loadComponent: () => import('./lecture/lecture').then((m) => m.Lecture),
    title: 'Lire une page · Babel',
  },
  {
    path: '**',
    // Chargement différé : ce code n'est téléchargé que si on tombe sur une adresse inconnue
    loadComponent: () => import('./layout/introuvable/introuvable').then((m) => m.Introuvable),
    title: 'Page introuvable · Babel',
  },
];
