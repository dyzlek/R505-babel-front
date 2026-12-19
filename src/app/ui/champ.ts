import { Component, computed, input } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';

// Un champ de formulaire : son libellé, la saisie (projetée), une aide et la première erreur.
// L'erreur ne s'affiche qu'une fois le champ quitté ou le formulaire envoyé : pas de rouge
// pendant qu'on tape la première lettre.
// La saisie projetée garde son [formField] et ses attributs : ce composant ne sait rien du métier.
@Component({
  selector: 'app-champ',
  template: `
    <label [for]="pour()" class="font-display text-2xl font-bold">{{ libelle() }}</label>
    <div class="mt-1"><ng-content /></div>
    @if (aide()) {
      <p [id]="pour() + '-aide'" class="mt-1 text-mine dark:text-gomme">{{ aide() }}</p>
    }
    <p [id]="pour() + '-erreur'" class="mt-1 min-h-6 text-crayon-rouge">
      @if (erreurVisible()) {
        {{ champ()().errors()[0]?.message }}
      }
    </p>
  `,
})
export class Champ {
  readonly libelle = input.required<string>();
  // L'id de la saisie : relie le libellé, l'aide et l'erreur à elle
  readonly pour = input.required<string>();
  readonly champ = input.required<FieldTree<string>>();
  readonly aide = input<string>();

  readonly erreurVisible = computed(() => {
    const etat = this.champ()();

    return etat.touched() && etat.invalid();
  });
}
