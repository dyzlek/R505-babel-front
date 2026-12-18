import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';

// Un petit formulaire : on colle une adresse, on arrive sur /pages/<adresse>.
// Le front ne vérifie que la présence : savoir si l'adresse est valable, c'est le travail
// du serveur (F5), qui le dira sur la page de lecture. Rien n'est corrigé, pas même un espace.
@Component({
  imports: [FormRoot, FormField],
  selector: 'app-ouvrir-adresse',
  template: `
    <form [formRoot]="formulaire" class="flex flex-col gap-3 sm:flex-row" novalidate>
      <label for="adresse" class="sr-only">Adresse d'une page</label>
      <input
        id="adresse"
        class="saisie flex-1 font-page"
        placeholder="0-w1-s1-v1:1"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        [formField]="formulaire.adresse"
        [attr.aria-invalid]="erreurVisible()"
        aria-describedby="adresse-erreur"
      />
      <button
        type="submit"
        class="trait bouillon px-5 py-2 font-display text-2xl font-bold hover:text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre focus-visible:outline-dashed"
      >
        Ouvrir
      </button>
    </form>
    <p id="adresse-erreur" class="mt-2 min-h-6 text-crayon-rouge">
      @if (erreurVisible()) {
        {{ formulaire.adresse().errors()[0]?.message }}
      }
    </p>
  `,
})
export class OuvrirAdresse {
  private readonly router = inject(Router);

  protected readonly modele = signal({ adresse: '' });

  protected readonly formulaire = form(
    this.modele,
    (champs) => {
      required(champs.adresse, { message: 'Collez une adresse, par exemple 0-w1-s1-v1:1.' });
    },
    {
      submission: {
        // Appelée seulement si le formulaire est valide. Le routeur encode l'adresse dans l'URL.
        action: async (champs) => {
          await this.router.navigate(['/pages', champs.adresse().value()]);
        },
      },
    },
  );

  // Une erreur s'affiche seulement une fois le champ quitté ou le formulaire envoyé
  protected erreurVisible() {
    const champ = this.formulaire.adresse();

    return champ.touched() && champ.invalid();
  }
}
