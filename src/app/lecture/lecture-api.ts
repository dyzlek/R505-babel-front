import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../http/api-url';
import type { PageLue, Schema } from '../http/schemas';

// Le seul endroit qui connaît les URL de la lecture
@Service()
export class LectureApi {
  private readonly api = inject(API_URL);
  private readonly http = inject(HttpClient);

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

  // F7, tirée par le serveur : chaque page a la même chance de sortir (V9).
  // Un appel ponctuel, au clic : HttpClient + firstValueFrom, pas une ressource.
  async auHasard(): Promise<string> {
    const tirage = await firstValueFrom(
      this.http.get<Schema<'PageDesignee'>>(`${this.api}/app/hasard`),
    );

    return tirage.adresse;
  }
}
