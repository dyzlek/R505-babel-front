import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { messagesErreur } from '../http/erreurs-api';
import { decouperAdresse, enLignes } from './adresse';
import { LectureApi } from './lecture-api';

// /pages/:adresse : lire une page (V1). L'adresse vient de l'URL (withComponentInputBinding),
// donc un lien partagé ou une page rechargée rouvre la même page.
@Component({
  imports: [RouterLink],
  selector: 'app-lecture',
  templateUrl: './lecture.html',
})
export class Lecture {
  // Rempli par le routeur à partir du « :adresse » de la route
  readonly adresse = input.required<string>();

  // Une ressource : la requête part toute seule, et repart si l'adresse change
  protected readonly page = inject(LectureApi).page(this.adresse);

  protected readonly emplacement = computed(() => decouperAdresse(this.adresse()));

  // Un hexagone peut compter 3 000 caractères : on n'en montre que le début et la fin
  protected readonly hexagoneCourt = computed(() => {
    const hexagone = this.emplacement()?.hexagone ?? '';

    return hexagone.length > 24 ? `${hexagone.slice(0, 10)}…${hexagone.slice(-10)}` : hexagone;
  });

  // On teste hasValue() avant value() : lire value() d'une ressource en erreur lève une exception
  protected readonly lignes = computed(() =>
    this.page.hasValue() ? enLignes(this.page.value().texte) : [],
  );

  protected readonly messages = computed(() => messagesErreur(this.page.error()));
}
