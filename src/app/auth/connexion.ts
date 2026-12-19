import { Component, PendingTasks, inject, input, signal } from '@angular/core';
import {
  type FieldTree,
  FormField,
  FormRoot,
  type TreeValidationResult,
  form,
  required,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { trierErreurs } from '../http/erreurs-formulaire';
import { Champ } from '../ui/champ';
import { Auth } from './auth';
import { retourSur } from './gardes';

interface ModeleConnexion {
  email: string;
  mot_de_passe: string;
}

// /connexion (M1). ?retour= : la page où revenir ensuite ; ?expiree=1 : la session venait de
// tomber (401), on le dit au lieu de laisser croire à une erreur.
@Component({
  imports: [FormRoot, FormField, RouterLink, Champ],
  selector: 'app-connexion',
  template: `
    <div class="mx-auto max-w-md py-6 sm:py-10">
      <h1 class="font-display text-5xl font-bold sm:text-6xl">Connexion</h1>

      @if (expiree()) {
        <p class="trait mt-6 p-4 text-lg" role="status">
          Votre session a pris fin. Reconnectez-vous pour continuer.
        </p>
      }

      <form [formRoot]="formulaire" class="mt-8 flex flex-col gap-2" novalidate>
        <app-champ libelle="Email" pour="email" [champ]="formulaire.email">
          <input
            id="email"
            type="email"
            class="saisie w-full"
            autocomplete="email"
            [formField]="formulaire.email"
            [attr.aria-invalid]="formulaire.email().touched() && formulaire.email().invalid()"
            aria-describedby="email-erreur"
          />
        </app-champ>
        <app-champ libelle="Mot de passe" pour="mot_de_passe" [champ]="formulaire.mot_de_passe">
          <input
            id="mot_de_passe"
            type="password"
            class="saisie w-full"
            autocomplete="current-password"
            [formField]="formulaire.mot_de_passe"
            [attr.aria-invalid]="
              formulaire.mot_de_passe().touched() && formulaire.mot_de_passe().invalid()
            "
            aria-describedby="mot_de_passe-erreur"
          />
        </app-champ>

        @if (erreursGenerales().length > 0) {
          <ul role="alert" class="text-lg text-crayon-rouge">
            @for (message of erreursGenerales(); track $index) {
              <li>{{ message }}</li>
            }
          </ul>
        }

        <button type="submit" class="bouton-crayon mt-2" [disabled]="formulaire().submitting()">
          {{ formulaire().submitting() ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>

      <p class="mt-6 text-lg">
        Pas encore de compte ?
        <a
          routerLink="/inscription"
          [queryParams]="{ retour: retour() }"
          class="vague hover:text-encre"
          >Créer un compte</a
        >
      </p>
    </div>
  `,
})
export class Connexion {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly taches = inject(PendingTasks);

  // Paramètres d'URL (withComponentInputBinding) : absents, ils valent undefined
  readonly retour = input<string | undefined>(undefined);
  readonly expiree = input<string | undefined>(undefined);

  protected readonly modele = signal<ModeleConnexion>({ email: '', mot_de_passe: '' });
  protected readonly erreursGenerales = signal<string[]>([]);

  // Pas de règle de longueur ni de format ici : à la connexion, le serveur seul juge.
  // Il répond pareil pour un email inconnu et un mauvais mot de passe (ERR_INVALID_CREDENTIALS),
  // pour ne pas révéler quels emails ont un compte.
  protected readonly formulaire = form(
    this.modele,
    (champs) => {
      required(champs.email, { message: 'Indiquez votre email.' });
      required(champs.mot_de_passe, { message: 'Indiquez votre mot de passe.' });
    },
    {
      submission: {
        // PendingTasks : whenStable() (tests) attend la fin de la connexion
        action: async (champs) => {
          const terminer = this.taches.add();

          try {
            return await this.envoyer(champs);
          } finally {
            terminer();
          }
        },
      },
    },
  );

  private async envoyer(champs: FieldTree<ModeleConnexion>): Promise<TreeValidationResult> {
    this.erreursGenerales.set([]);

    try {
      await this.auth.connecter(champs().value());
      await this.router.navigateByUrl(retourSur(this.retour()));

      return undefined;
    } catch (erreur) {
      // 401 (identifiants) et 403 (compte suspendu) n'ont pas de champ : message général
      const { parChamp, generales } = trierErreurs(erreur, {
        email: champs.email,
        mot_de_passe: champs.mot_de_passe,
      });
      this.erreursGenerales.set(generales);

      return parChamp;
    }
  }
}
