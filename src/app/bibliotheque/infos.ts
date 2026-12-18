import { httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../http/api-url';
import type { Infos as InfosApi } from '../http/schemas';

// GET /app/infos : ce que la bibliothèque dit d'elle-même (nom, constantes, limites).
// Ça ne change pas pendant une visite : une seule requête, partagée par toute l'application.
@Service()
export class Infos {
  private readonly api = inject(API_URL);

  readonly infos = httpResource<InfosApi>(() => `${this.api}/app/infos`);
}
