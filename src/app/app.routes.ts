import { Routes } from '@angular/router';
import { Accueil } from './accueil/accueil';

// Le routeur essaie les routes dans l'ordre : les routes fixes d'abord, '**' toujours en dernier
export const routes: Routes = [
  { path: '', component: Accueil, title: 'La Bibliothèque de Babel' },
];
