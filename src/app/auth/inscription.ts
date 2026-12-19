import { Component, PendingTasks, inject, input, signal } from '@angular/core';
import {
  type FieldTree,
  FormField,
  FormRoot,
  type TreeValidationResult,
  email,
  form,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { trierErreurs } from '../http/erreurs-formulaire';
import { Champ } from '../ui/champ';
import { Auth } from './auth';
import { retourSur } from './gardes';

// Les noms du contrat (DemandeInscription) : une erreur 422 ou 409 qui nomme « email »
// ou « mot_de_passe » s'affiche ainsi sous le bon champ
interface ModeleInscription {
  pseudo: string;
  email: string;
  mot_de_passe: string;
}

// /inscription (V19) : le compte est créé et la session ouverte dans la même réponse
@Component({
  imports: [FormRoot, FormField, RouterLink, Champ],
  selector: 'app-inscription',
  template: `
    <div class="mx-auto max-w-md py-6 sm:py-10">
      <h1 class="font-display text-5xl font-bold sm:text-6xl">Créer un compte</h1>
      <p class="mt-4 text-xl leading-relaxed text-mine dark:text-gomme">
        Un compte sert à garder des pages, en faire des collections et les annoter.
      </p>

      <form [formRoot]="formulaire" class="mt-8 flex flex-col gap-2" novalidate>
        <app-champ
          libelle="Pseudo"
          pour="pseudo"
          aide="Ce que les autres verront, 30 caractères au plus."
          [champ]="formulaire.pseudo"
        >
          <input
            id="pseudo"
            class="saisie w-full"
            autocomplete="username"
            [formField]="formulaire.pseudo"
            [attr.aria-invalid]="formulaire.pseudo().touched() && formulaire.pseudo().invalid()"
            aria-describedby="pseudo-aide pseudo-erreur"
          />
        </app-champ>
        <app-champ
          libelle="Email"
          pour="email"
          aide="Pour vous connecter. Il n'est jamais montré aux autres."
          [champ]="formulaire.email"
        >
          <input
            id="email"
            type="email"
            class="saisie w-full"
            autocomplete="email"
            [formField]="formulaire.email"
            [attr.aria-invalid]="formulaire.email().touched() && formulaire.email().invalid()"
            aria-describedby="email-aide email-erreur"
          />
        </app-champ>
        <app-champ
          libelle="Mot de passe"
          pour="mot_de_passe"
          aide="8 caractères au moins."
          [champ]="formulaire.mot_de_passe"
        >
          <input
            id="mot_de_passe"
            type="password"
            class="saisie w-full"
            autocomplete="new-password"
            [formField]="formulaire.mot_de_passe"
            [attr.aria-invalid]="
              formulaire.mot_de_passe().touched() && formulaire.mot_de_passe().invalid()
            "
            aria-describedby="mot_de_passe-aide mot_de_passe-erreur"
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
          {{ formulaire().submitting() ? 'Création…' : 'Créer mon compte' }}
        </button>
      </form>

      <p class="mt-6 text-lg">
        Déjà un compte ?
        <a
          routerLink="/connexion"
          [queryParams]="{ retour: retour() }"
          class="vague hover:text-encre"
          >Se connecter</a
        >
      </p>
    </div>
  `,
})
export class Inscription {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly taches = inject(PendingTasks);

  readonly retour = input<string | undefined>(undefined);

  protected readonly modele = signal<ModeleInscription>({
    pseudo: '',
    email: '',
    mot_de_passe: '',
  });
  protected readonly erreursGenerales = signal<string[]>([]);

  // Les mêmes limites que le contrat, pour prévenir avant l'envoi. Le serveur vérifie quand
  // même : ces règles se contournent depuis la console ou avec Bruno.
  protected readonly formulaire = form(
    this.modele,
    (champs) => {
      required(champs.pseudo, { message: 'Choisissez un pseudo.' });
      maxLength(champs.pseudo, 30, { message: 'Le pseudo fait 30 caractères au plus.' });
      required(champs.email, { message: 'Indiquez votre email.' });
      email(champs.email, { message: "Cet email n'a pas la bonne forme." });
      required(champs.mot_de_passe, { message: 'Choisissez un mot de passe.' });
      minLength(champs.mot_de_passe, 8, {
        message: 'Le mot de passe fait 8 caractères au moins.',
      });
    },
    {
      submission: {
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

  private async envoyer(champs: FieldTree<ModeleInscription>): Promise<TreeValidationResult> {
    this.erreursGenerales.set([]);

    try {
      await this.auth.inscrire(champs().value());
      await this.router.navigateByUrl(retourSur(this.retour()));

      return undefined;
    } catch (erreur) {
      // 409 ERR_ALREADY_EXISTS (champ email) sous l'email ; 403 ERR_REGISTRATION_CLOSED en général
      const { parChamp, generales } = trierErreurs(erreur, {
        pseudo: champs.pseudo,
        email: champs.email,
        mot_de_passe: champs.mot_de_passe,
      });
      this.erreursGenerales.set(generales);

      return parChamp;
    }
  }
}
