import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth/auth';

// /moi : le membre connecté (M1), derrière la garde membreConnecte.
// Les données viennent de GET /app/moi, déjà demandé au démarrage : pas de nouvel appel.
@Component({
  imports: [RouterLink],
  selector: 'app-profil',
  template: `
    @if (auth.membre(); as membre) {
      <div class="mx-auto max-w-md py-6 sm:py-10">
        <h1 class="font-display text-5xl font-bold break-words sm:text-6xl">
          {{ membre.pseudo }}
        </h1>
        <dl class="trait mt-6 grid gap-x-6 gap-y-2 p-4 text-lg sm:grid-cols-[auto_1fr] lg:p-6">
          <dt class="text-mine dark:text-gomme">Email</dt>
          <dd class="[overflow-wrap:anywhere]">{{ membre.email }}</dd>
          <dt class="text-mine dark:text-gomme">Rôle</dt>
          <dd>{{ membre.role === 'admin' ? 'Administrateur' : 'Membre' }}</dd>
          <dt class="text-mine dark:text-gomme">Membre depuis le</dt>
          <dd>{{ depuis() }}</dd>
        </dl>
        <a routerLink="/moi/marque-pages" class="mt-6 inline-block text-xl vague hover:text-encre"
          >Mes marque-pages</a
        >
        <button type="button" class="bouton-crayon mt-8 block" (click)="deconnecter()">
          Se déconnecter
        </button>
      </div>
    }
  `,
})
export class Profil {
  protected readonly auth = inject(Auth);
  private readonly router = inject(Router);

  // cree_le est une date ISO (contrat) : on l'écrit en toutes lettres, en français
  protected readonly depuis = computed(() => {
    const cree = this.auth.membre()?.cree_le;

    return cree
      ? new Date(cree).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '';
  });

  protected async deconnecter() {
    await this.auth.deconnecter();
    await this.router.navigateByUrl('/');
  }
}
