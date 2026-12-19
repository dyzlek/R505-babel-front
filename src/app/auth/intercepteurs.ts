import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../http/api-url';
import { Auth, SANS_REDIRECTION } from './auth';

// Vrai seulement pour une URL de notre API. Comparer au préfixe suivi d'un « / » : un simple
// startsWith(api) laisserait passer http://localhost:8000/api/v1.autre-site.com.
export function versNotreApi(url: string, api: string): boolean {
  return url === api || url.startsWith(`${api}/`);
}

// Joint le jeton Bearer, et seulement vers notre API : une requête vers un autre serveur
// (une autre bibliothèque, un service tiers) ne doit jamais le recevoir.
// La requête est immuable : on en fabrique une copie avec l'en-tête (clone).
export const authInterceptor: HttpInterceptorFn = (requete, suivant) => {
  const jeton = inject(Auth).jeton();

  if (!jeton || !versNotreApi(requete.url, inject(API_URL))) {
    return suivant(requete);
  }

  return suivant(requete.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }));
};

// Un 401 sur une requête qui portait notre jeton : la session n'existe plus côté serveur
// (révoquée, compte supprimé). On l'oublie et on propose de se reconnecter, avec l'adresse
// où revenir. Un 401 sans jeton (mauvais mot de passe à la connexion) ne change rien ici.
export const sessionInterceptor: HttpInterceptorFn = (requete, suivant) => {
  const auth = inject(Auth);
  const router = inject(Router);

  return suivant(requete).pipe(
    catchError((erreur: unknown) => {
      if (
        erreur instanceof HttpErrorResponse &&
        erreur.status === 401 &&
        requete.headers.has('Authorization')
      ) {
        auth.oublier();

        if (!requete.context.get(SANS_REDIRECTION)) {
          void router.navigate(['/connexion'], {
            queryParams: { retour: router.url, expiree: 1 },
          });
        }
      }

      return throwError(() => erreur);
    }),
  );
};
