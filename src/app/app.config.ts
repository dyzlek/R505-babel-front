import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { Auth } from './auth/auth';
import { authInterceptor, sessionInterceptor } from './auth/intercepteurs';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding : les paramètres d'URL arrivent dans les input() des pages.
    provideRouter(routes, withComponentInputBinding()),
    // withFetch : HttpClient passe par fetch, ce que le SSR (Node) sait faire.
    // Les intercepteurs, dans l'ordre : le premier joint le jeton, le second voit donc une
    // requête qui le porte, et réagit à un 401.
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, sessionInterceptor])),
    // Avant le premier affichage : le jeton gardé est-il encore valable ? (GET /app/moi)
    provideAppInitializer(() => inject(Auth).restaurer()),
    provideClientHydration(),
  ],
};
