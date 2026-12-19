import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../http/api-url';
import type { DemandeRecherche, ResultatRecherche } from '../http/schemas';

// Le seul endroit qui connaît l'URL de la recherche
@Service()
export class RechercheApi {
  private readonly api = inject(API_URL);
  private readonly http = inject(HttpClient);

  // POST, comme le veut le contrat : le texte tapé n'a pas encore de limite (il peut perdre des
  // caractères à la normalisation), il voyage dans le corps. Le serveur normalise (F3) puis
  // cherche (F2) ; il renvoie l'adresse et le texte réellement cherché (V6), jamais la
  // position : le front la calcule (F4).
  chercher(demande: DemandeRecherche): Promise<ResultatRecherche> {
    return firstValueFrom(this.http.post<ResultatRecherche>(`${this.api}/app/recherches`, demande));
  }
}
