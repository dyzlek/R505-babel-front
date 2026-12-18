import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Toute adresse du front qu'aucune route ne connaît arrive ici (route '**', en dernier)
@Component({
  imports: [RouterLink],
  selector: 'app-introuvable',
  template: `
    <section class="py-20 text-center">
      <p class="font-display text-7xl font-bold text-sepia dark:text-dorure">404</p>
      <h1 class="mt-4 text-2xl font-semibold">Cette salle n'existe pas</h1>
      <p class="mt-2 text-stone-600 dark:text-stone-400">
        Même la Bibliothèque de Babel a ses limites.
      </p>
      <a routerLink="/" class="mt-6 inline-block underline hover:text-sepia">Retour à l'accueil</a>
    </section>
  `,
})
export class Introuvable {}
