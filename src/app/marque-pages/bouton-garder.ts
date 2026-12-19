import { HttpErrorResponse } from '@angular/common/http';
import { Component, PendingTasks, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth/auth';
import { estReponseErreur, messagesErreur } from '../http/erreurs-api';
import type { PageLue } from '../http/schemas';
import { MarquePagesApi } from './marque-pages-api';

// Le marque-page du membre sur cette page, tel que GET /app/pages/{adresse} le renvoie.
// Repris du contrat plutôt que réécrit : l'id y est une chaîne (« "12" »), pas un nombre.
export type MarquePageDeLaPage = NonNullable<PageLue['marque_page']>;

// « Garder cette page » (M2), sous la page lue. Trois états :
// - visiteur : un lien vers la connexion, qui ramène ici ensuite ;
// - page déjà gardée : on le dit, avec un lien vers la liste ;
// - sinon : le bouton.
@Component({
  imports: [RouterLink],
  selector: 'app-bouton-garder',
  template: `
    @if (!auth.connecte()) {
      <a
        routerLink="/connexion"
        [queryParams]="{ retour: router.url }"
        class="text-lg vague hover:text-encre"
        >Connectez-vous pour garder cette page</a
      >
    } @else if (garde() || dejaGardee()) {
      <p class="text-lg" role="status">
        <span aria-hidden="true">✓</span>
        {{ dejaGardee() ? 'Cette page est déjà dans vos marque-pages.' : 'Page gardée.' }}
        <a routerLink="/moi/marque-pages" class="vague hover:text-encre">Mes marque-pages</a>
      </p>
    } @else {
      <button
        type="button"
        class="bouton-crayon"
        [disabled]="enCours()"
        [attr.aria-busy]="enCours()"
        (click)="garder()"
      >
        {{ enCours() ? 'Un instant…' : 'Garder cette page' }}
      </button>
    }
    <p class="mt-1 text-crayon-rouge" role="alert">{{ erreur() }}</p>
  `,
})
export class BoutonGarder {
  readonly adresse = input.required<string>();
  readonly bibliotheque = input<string>();
  readonly marquePage = input<MarquePageDeLaPage | null>(null);

  protected readonly auth = inject(Auth);
  protected readonly router = inject(Router);
  private readonly api = inject(MarquePagesApi);
  private readonly taches = inject(PendingTasks);

  // Part de ce que dit le serveur pour cette page, puis change au clic. linkedSignal : si on
  // passe à une autre page (nouvelle valeur de marquePage), il repart de la nouvelle valeur.
  protected readonly garde = linkedSignal<MarquePageDeLaPage | null>(() => this.marquePage());
  // Un 409 : la page était déjà gardée (dans un autre onglet, par exemple)
  protected readonly dejaGardee = linkedSignal(() => {
    this.adresse();

    return false;
  });
  protected readonly enCours = signal(false);
  protected readonly erreur = signal('');

  protected garder() {
    return this.taches.run(async () => {
      this.enCours.set(true);
      this.erreur.set('');

      try {
        const cree = await this.api.garder(this.adresse(), this.bibliotheque());
        this.garde.set({ id: cree.id, titre: cree.titre });
      } catch (e) {
        // Règle 7 : une page ne se garde qu'une fois. Ce n'est pas une erreur pour la personne,
        // on lui dit simplement que c'est déjà fait.
        if (
          e instanceof HttpErrorResponse &&
          e.status === 409 &&
          estReponseErreur(e.error) &&
          e.error.erreurs.some((x) => x.code === 'ERR_ALREADY_EXISTS')
        ) {
          this.dejaGardee.set(true);
        } else {
          this.erreur.set(messagesErreur(e)[0]);
        }
      } finally {
        this.enCours.set(false);
      }
    });
  }
}
