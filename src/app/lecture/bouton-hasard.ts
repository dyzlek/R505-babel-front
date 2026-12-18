import { Component, PendingTasks, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { messagesErreur } from '../http/erreurs-api';
import { LectureApi } from './lecture-api';

// « Au hasard » (V9) : demande une adresse au serveur, puis ouvre /pages/<adresse>.
// Un bouton et non un lien vers une route /hasard : chaque clic doit tirer une nouvelle page.
// Un lien pourrait être préchargé ou gardé en cache, et le bouton Retour du navigateur
// retirerait au sort au lieu de revenir à la page lue. C'est /pages/<adresse> qu'on partage.
@Component({
  selector: 'app-bouton-hasard',
  host: { class: 'inline-flex flex-col items-start' },
  template: `
    <button
      type="button"
      [class]="classe()"
      [disabled]="enCours()"
      [attr.aria-busy]="enCours()"
      (click)="tirer()"
    >
      {{ enCours() ? 'Tirage…' : libelle() }}
    </button>
    <p class="text-base text-crayon-rouge" role="alert">{{ erreur() }}</p>
  `,
})
export class BoutonHasard {
  readonly libelle = input('Une page au hasard');
  readonly classe = input('');

  private readonly lecture = inject(LectureApi);
  private readonly router = inject(Router);
  private readonly taches = inject(PendingTasks);

  protected readonly enCours = signal(false);
  protected readonly erreur = signal('');

  // PendingTasks.run : Angular sait qu'un travail est en cours jusqu'à la fin du tirage et de
  // la navigation. Sans lui, il croirait l'application « stable » trop tôt (les tests, le SSR).
  protected tirer() {
    return this.taches.run(async () => {
      this.enCours.set(true);
      this.erreur.set('');

      try {
        const adresse = await this.lecture.auHasard();
        await this.router.navigate(['/pages', adresse]);
      } catch (e) {
        this.erreur.set(messagesErreur(e)[0]);
      } finally {
        this.enCours.set(false);
      }
    });
  }
}
