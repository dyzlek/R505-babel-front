import { Component } from '@angular/core';

// La page d'accueil : en attendant la lecture et la recherche, elle présente la bibliothèque
@Component({
  selector: 'app-accueil',
  template: `
    <section class="py-10">
      <h1 class="font-display text-4xl font-bold text-balance sm:text-5xl">
        La Bibliothèque de Babel
      </h1>
      <p class="mt-4 max-w-prose leading-relaxed text-stone-600 dark:text-stone-400">
        Une bibliothèque qui contient toutes les pages possibles : 3 200 caractères pris parmi 29
        symboles. Chaque adresse ouvre une page de lettres sans suite, et une phrase peut s'y
        cacher.
      </p>
    </section>
  `,
})
export class Accueil {}
