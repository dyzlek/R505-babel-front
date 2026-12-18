import { Component } from '@angular/core';

// La page d'accueil : en attendant la lecture et la recherche, elle présente la bibliothèque
@Component({
  selector: 'app-accueil',
  template: `
    <section class="flex flex-col-reverse items-start gap-8 py-10 sm:flex-row sm:items-center">
      <div>
        <h1 class="font-display text-5xl leading-none font-bold text-balance sm:text-7xl">
          La Bibliothèque de Babel
        </h1>
        <p class="mt-6 max-w-prose text-xl leading-relaxed text-mine dark:text-gomme">
          Une bibliothèque qui contient toutes les pages possibles : 3 200 caractères pris parmi 29
          symboles. Chaque adresse ouvre une page de lettres sans suite, et une phrase peut s'y
          cacher.
        </p>
      </div>

      <!-- Une salle de la bibliothèque, dessinée au crayon : un hexagone au trait un peu tremblé.
           Décorative, donc cachée aux lecteurs d'écran. -->
      <svg
        class="size-32 shrink-0 -rotate-6 sm:size-44"
        viewBox="0 0 100 100"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M50 6 L89 28 L88.5 73 L50.5 94 L11 72.5 L12 27 Z" />
        <path d="M51 9 L86 29.5 L87 71 L49 91 L13.5 71 L13 29.5 Z" opacity=".45" />
        <path d="M35 40 h30 M35 50 h26 M35 60 h28" class="text-encre" stroke="currentColor" />
      </svg>
    </section>
  `,
})
export class Accueil {}
