import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Infos } from '../bibliotheque/infos';
import { messagesErreur } from '../http/erreurs-api';
import { decouperAdresse, enLignes } from './adresse';
import { LectureApi } from './lecture-api';
import { type Niveau, type Voisinage, voisine } from './voisine';

// Les niveaux au-dessus de la page (V3), avec leurs libellés accordés
const NIVEAUX: { niveau: Niveau; nom: string; precedent: string; suivant: string }[] = [
  { niveau: 'volume', nom: 'volume', precedent: 'Volume précédent', suivant: 'Volume suivant' },
  {
    niveau: 'etagere',
    nom: 'étagère',
    precedent: 'Étagère précédente',
    suivant: 'Étagère suivante',
  },
  { niveau: 'mur', nom: 'mur', precedent: 'Mur précédent', suivant: 'Mur suivant' },
  {
    niveau: 'hexagone',
    nom: 'hexagone',
    precedent: 'Hexagone précédent',
    suivant: 'Hexagone suivant',
  },
];

// L'adresse voisine, ou null au bord de la bibliothèque (ERR_LIBRARY_LIMIT) : pas de lien
function cible(v: Voisinage): string | null {
  return 'adresse' in v ? v.adresse : null;
}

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

  private readonly infos = inject(Infos).infos;

  protected readonly niveaux = NIVEAUX;

  // F6 sur l'adresse que le serveur vient d'accepter, pour chaque niveau et chaque sens.
  // Il faut le dernier hexagone (GET /app/infos) : tant qu'il n'est pas arrivé, pas de liens.
  protected readonly voisines = computed(() => {
    if (!this.page.hasValue() || !this.infos.hasValue()) {
      return undefined;
    }

    const adresse = this.page.value().adresse;
    const dernier = this.infos.value().constantes.dernier_hexagone;
    const autour = (niveau: Niveau) => ({
      precedente: cible(voisine(adresse, 'precedente', niveau, dernier)),
      suivante: cible(voisine(adresse, 'suivante', niveau, dernier)),
    });

    return {
      page: autour('page'),
      volume: autour('volume'),
      etagere: autour('etagere'),
      mur: autour('mur'),
      hexagone: autour('hexagone'),
    };
  });
}
