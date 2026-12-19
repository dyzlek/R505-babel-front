import { Routes } from '@angular/router';
import { Accueil } from './accueil/accueil';

// Le routeur essaie les routes dans l'ordre : les routes fixes d'abord, '**' toujours en dernier
export const routes: Routes = [
  { path: '', component: Accueil, title: 'La Bibliothèque de Babel' },
  {
    path: 'recherche',
    loadComponent: () => import('./recherche/recherche').then((m) => m.Recherche),
    title: 'Chercher un texte · Babel',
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
