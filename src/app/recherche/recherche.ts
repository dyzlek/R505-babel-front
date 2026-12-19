import { Component } from '@angular/core';
import { ChercherTexte } from './chercher-texte';

// /recherche : chercher un texte dans la bibliothèque (V4 à V7)
@Component({
  imports: [ChercherTexte],
  selector: 'app-recherche',
  template: `
    <div class="mx-auto max-w-2xl py-6 sm:py-10">
      <h1 class="font-display text-5xl font-bold sm:text-6xl">Chercher un texte</h1>
      <p class="mt-4 text-xl leading-relaxed text-mine dark:text-gomme">
        Toute phrase de 3 200 caractères au plus est écrite quelque part dans la bibliothèque.
        Écrivez-la : on vous ouvre la page qui la contient, phrase surlignée.
      </p>
      <app-chercher-texte class="mt-8 block" />
    </div>
  `,
})
export class Recherche {}
