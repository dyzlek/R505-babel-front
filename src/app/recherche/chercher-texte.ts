import { HttpErrorResponse } from '@angular/common/http';
import { Component, PendingTasks, inject, signal } from '@angular/core';
import {
  type FieldTree,
  FormField,
  FormRoot,
  type TreeValidationResult,
  type ValidationError,
  form,
  required,
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { estReponseErreur, messagesErreur } from '../http/erreurs-api';
import { RechercheApi } from './recherche-api';

// Les deux modes que propose l'interface (V5). Le mode « page » existe dans le contrat,
// mais il sert à l'import d'un compte (M12) : le CDC dit de ne pas le proposer ici.
const MODES = [
  { valeur: 'exact', nom: 'Le texte seul', aide: 'le reste de la page est en espaces' },
  { valeur: 'bruit', nom: 'Le texte dans du bruit', aide: 'entouré de lettres au hasard' },
] as const;

type ModeAffiche = (typeof MODES)[number]['valeur'];

interface ModeleRecherche {
  texte: string;
  mode: ModeAffiche;
}

// Le formulaire de recherche (V4, V5). En cas de succès, on ouvre la page trouvée, avec le
// texte réellement cherché dans l'URL (?texte=) : la page de lecture le surligne (V7) et
// l'affiche (V6). Dans l'URL plutôt qu'en mémoire : le lien se partage et survit au rechargement.
// Taille : texte normalisé (3 200 au plus, 29 symboles, l'espace devient « + ») et adresse
// (3 018 au plus) font moins de 7 Ko, sous la limite courante des serveurs (8 Ko).
@Component({
  imports: [FormRoot, FormField],
  selector: 'app-chercher-texte',
  template: `
    <form [formRoot]="formulaire" class="flex flex-col gap-4" novalidate>
      <div>
        <label for="texte" class="font-display text-2xl font-bold">Le texte à chercher</label>
        <textarea
          id="texte"
          rows="4"
          class="saisie mt-2 w-full font-page"
          placeholder="Une phrase, un poème, votre nom…"
          spellcheck="false"
          [formField]="formulaire.texte"
          [attr.aria-invalid]="erreurVisible()"
          aria-describedby="texte-aide texte-erreur"
        ></textarea>
        <p id="texte-aide" class="mt-1 text-mine dark:text-gomme">
          Majuscules, accents et apostrophes sont convertis : vous verrez le texte réellement
          cherché.
        </p>
        <p id="texte-erreur" class="mt-1 min-h-6 text-crayon-rouge">
          @if (erreurVisible()) {
            {{ formulaire.texte().errors()[0]?.message }}
          }
        </p>
      </div>

      <!-- Un téléphone empile les deux choix ; à partir de sm, ils sont côte à côte -->
      <fieldset>
        <legend class="font-display text-2xl font-bold">Comment le trouver</legend>
        <div class="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-8">
          @for (mode of modes; track mode.valeur) {
            <label class="flex cursor-pointer items-baseline gap-2 text-lg">
              <input
                type="radio"
                class="accent-encre"
                [value]="mode.valeur"
                [formField]="formulaire.mode"
              />
              <span
                >{{ mode.nom }}
                <span class="block text-base text-mine dark:text-gomme">{{ mode.aide }}</span></span
              >
            </label>
          }
        </div>
      </fieldset>

      <!-- Pleine largeur sur téléphone (facile à toucher), à sa taille à partir de sm -->
      <button
        type="submit"
        class="trait bouillon w-full px-5 py-2 font-display text-2xl font-bold hover:text-encre focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-encre focus-visible:outline-dashed disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:self-start"
        [disabled]="formulaire().submitting()"
      >
        {{ formulaire().submitting() ? 'Recherche…' : 'Chercher' }}
      </button>

      @if (erreursGenerales().length > 0) {
        <ul role="alert" class="text-crayon-rouge">
          @for (message of erreursGenerales(); track $index) {
            <li>{{ message }}</li>
          }
        </ul>
      }
    </form>
  `,
})
export class ChercherTexte {
  private readonly api = inject(RechercheApi);
  private readonly router = inject(Router);
  private readonly taches = inject(PendingTasks);

  protected readonly modes = MODES;

  protected readonly modele = signal<ModeleRecherche>({
    texte: '',
    mode: 'exact',
  });

  // Les erreurs qui ne visent pas un champ : serveur éteint, quota (429)...
  protected readonly erreursGenerales = signal<string[]>([]);

  protected readonly formulaire = form(
    this.modele,
    (champs) => {
      // Seule vérification locale : la présence. « ?! » est vide une fois normalisé, et un texte
      // de 4 000 caractères peut en faire moins de 3 200 après conversion : c'est le serveur qui
      // sait (ERR_EMPTY_QUERY, ERR_TEXT_TOO_LONG), on affiche sa réponse sous le champ.
      required(champs.texte, { message: 'Écrivez le texte à chercher.' });
    },
    {
      submission: {
        // PendingTasks : Angular sait qu'un travail est en cours jusqu'à la navigation, donc
        // whenStable() (tests, rendu serveur) attend la fin de la recherche, pas seulement le clic.
        // add() plutôt que run() : run() ne rend pas le résultat, dont le formulaire a besoin
        // (les erreurs du serveur).
        action: async (champs) => {
          const terminer = this.taches.add();

          try {
            return await this.chercher(champs);
          } finally {
            terminer();
          }
        },
      },
    },
  );

  private async chercher(champs: FieldTree<ModeleRecherche>): Promise<TreeValidationResult> {
    this.erreursGenerales.set([]);

    try {
      const resultat = await this.api.chercher(champs().value());

      await this.router.navigate(['/pages', resultat.adresse], {
        queryParams: { texte: resultat.texte_normalise },
      });

      return undefined;
    } catch (erreur) {
      // Un 422 du contrat : une erreur sur le texte va sous le champ. Le mode ne peut pas
      // être faux depuis ces boutons : une telle erreur s'affiche avec les générales.
      if (erreur instanceof HttpErrorResponse && estReponseErreur(erreur.error)) {
        const erreurs: ValidationError.WithOptionalFieldTree[] = [];

        for (const e of erreur.error.erreurs) {
          if (e.champ === 'texte') {
            erreurs.push({ kind: e.code, message: e.message, fieldTree: champs.texte });
          } else {
            this.erreursGenerales.update((liste) => [...liste, e.message]);
          }
        }

        return erreurs;
      }

      this.erreursGenerales.set(messagesErreur(erreur));

      return undefined;
    }
  }

  // Une erreur s'affiche une fois le champ quitté ou le formulaire envoyé
  protected erreurVisible() {
    const champ = this.formulaire.texte();

    return champ.touched() && champ.invalid();
  }
}
