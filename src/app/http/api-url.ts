import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';

// L'adresse de l'API, rangée dans l'injecteur plutôt qu'importée partout :
// on la récupère avec inject(API_URL), et un test peut la remplacer.
export const API_URL = new InjectionToken<string>('API_URL', {
  factory: () => environment.apiUrl,
});
