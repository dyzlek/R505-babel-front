import { httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../http/api-url';
import type { PageLue } from '../http/schemas';

// Le seul endroit qui connaît les URL de la lecture
@Service()
export class LectureApi {
  private readonly api = inject(API_URL);

  // adresse est une fonction : si elle change (autre page), la requête repart toute seule.
  // undefined : pas encore d'adresse, aucune requête.
  page(adresse: () => string | undefined) {
    return httpResource<PageLue>(() => {
      const valeur = adresse();

      // encodeURIComponent : le « : » et tout caractère inattendu passent tels quels jusqu'au serveur,
      // qui décide seul si l'adresse est valable (une adresse ne se corrige pas).
      return valeur === undefined
        ? undefined
        : `${this.api}/app/pages/${encodeURIComponent(valeur)}`;
    });
  }
}
