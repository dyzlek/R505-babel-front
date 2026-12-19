import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../http/api-url';
import type { Schema } from '../http/schemas';

export type MarquePage = Schema<'MarquePage'>;
export type ListeMarquePages = Schema<'ListeMarquePages'>;

// Combien de marque-pages par lot (le contrat accepte de 1 à 50)
export const TAILLE_LOT = 20;

// Le seul endroit qui connaît les URL des marque-pages (M2, M3). Toutes demandent un jeton :
// l'intercepteur le joint, le serveur ne renvoie que ceux du membre.
@Service()
export class MarquePagesApi {
  private readonly api = inject(API_URL);
  private readonly http = inject(HttpClient);

  // Lecture : une ressource, qui repart toute seule quand le numéro de lot change
  liste(lot: () => number) {
    return httpResource<ListeMarquePages>(() => ({
      url: `${this.api}/app/moi/marque-pages`,
      params: { lot: lot(), taille: TAILLE_LOT },
    }));
  }

  // Écritures : des appels ponctuels, au clic
  garder(adresse: string, bibliotheque?: string): Promise<MarquePage> {
    return firstValueFrom(
      this.http.post<MarquePage>(`${this.api}/app/moi/marque-pages`, { adresse, bibliotheque }),
    );
  }

  // Un titre vide devient null : le contrat dit que null retire le titre
  renommer(id: string, titre: string): Promise<MarquePage> {
    const propre = titre.trim();

    return firstValueFrom(
      this.http.patch<MarquePage>(`${this.api}/app/moi/marque-pages/${encodeURIComponent(id)}`, {
        titre: propre === '' ? null : propre,
      }),
    );
  }

  retirer(id: string): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${this.api}/app/moi/marque-pages/${encodeURIComponent(id)}`),
    );
  }
}
