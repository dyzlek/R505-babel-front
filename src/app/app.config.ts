import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding : les paramètres d'URL arrivent dans les input() des pages.
    provideRouter(routes, withComponentInputBinding()),
    // withFetch : HttpClient passe par fetch, ce que le SSR (Node) sait faire.
    // Les intercepteurs (jeton Bearer, 401) viendront ici avec withInterceptors([...]).
    provideHttpClient(withFetch()),
    provideClientHydration(),
  ],
};
