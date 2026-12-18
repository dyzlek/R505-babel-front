import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Toute adresse du front qu'aucune route ne connaît arrive ici (route '**', en dernier)
@Component({
  imports: [RouterLink],
  selector: 'app-introuvable',
  template: `
    <section class="py-20 text-center">
      <p
        class="bouillon inline-block -rotate-3 font-display text-9xl leading-none font-bold text-crayon-rouge"
      >
        404
      </p>
      <h1 class="mt-6 font-display text-4xl font-bold">Cette salle n'existe pas</h1>
      <p class="mt-2 text-xl text-mine dark:text-gomme">
        Même la Bibliothèque de Babel a ses limites.
      </p>
      <a
        routerLink="/"
        class="mt-8 inline-block text-xl underline decoration-wavy underline-offset-4 hover:text-crayon-rouge"
        >Retour à l'accueil</a
      >
    </section>
  `,
})
export class Introuvable {}
