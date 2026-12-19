import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../http/api-url';
import { Auth } from './auth';
import { authInterceptor, sessionInterceptor, versNotreApi } from './intercepteurs';

@Component({ template: '' })
class PageVide {}

const API = 'http://api.test/api/v1';
const MEMBRE = {
  id: 1,
  pseudo: 'lucie',
  email: 'lucie@example.com',
  role: 'membre',
  cree_le: '2026-12-01T10:00:00Z',
};

// Une application de test avec les deux intercepteurs, connectée ou non
async function preparer(connecte: boolean) {
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: PageVide }]),
      provideHttpClient(withInterceptors([authInterceptor, sessionInterceptor])),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: API },
    ],
  });

  const http = TestBed.inject(HttpClient);
  const serveur = TestBed.inject(HttpTestingController);
  const auth = TestBed.inject(Auth);

  if (connecte) {
    const connexion = auth.connecter({ email: MEMBRE.email, mot_de_passe: 'secret123' });
    serveur
      .expectOne(`${API}/app/auth/connexion`)
      .flush({ jeton: 'jeton-de-lucie', type: 'Bearer', utilisateur: MEMBRE });
    await connexion;
  }

  return { http, serveur, auth, router: TestBed.inject(Router) };
}

describe('versNotreApi', () => {
  it("reconnaît notre API, et pas un site dont l'adresse commence pareil", () => {
    expect(versNotreApi(`${API}/app/moi`, API)).toBe(true);
    expect(versNotreApi(API, API)).toBe(true);
    expect(versNotreApi('http://api.test/api/v1.autre-site.com/vol', API)).toBe(false);
    expect(versNotreApi('https://autre-bibliotheque.fr/api/v1/pages/1', API)).toBe(false);
  });
});

describe('authInterceptor', () => {
  it('joint le jeton aux requêtes vers notre API', async () => {
    const { http, serveur } = await preparer(true);

    void firstValueFrom(http.get(`${API}/app/moi`));

    expect(serveur.expectOne(`${API}/app/moi`).request.headers.get('Authorization')).toBe(
      'Bearer jeton-de-lucie',
    );
  });

  it("n'envoie jamais le jeton à un autre serveur", async () => {
    const { http, serveur } = await preparer(true);

    void firstValueFrom(http.get('https://autre-bibliotheque.fr/api/v1/infos'));
    void firstValueFrom(http.get('http://api.test/api/v1.autre-site.com/vol'));

    expect(
      serveur
        .expectOne('https://autre-bibliotheque.fr/api/v1/infos')
        .request.headers.has('Authorization'),
    ).toBe(false);
    expect(
      serveur
        .expectOne('http://api.test/api/v1.autre-site.com/vol')
        .request.headers.has('Authorization'),
    ).toBe(false);
  });

  it("n'ajoute rien pour un visiteur", async () => {
    const { http, serveur } = await preparer(false);

    void firstValueFrom(http.get(`${API}/app/infos`));

    expect(serveur.expectOne(`${API}/app/infos`).request.headers.has('Authorization')).toBe(false);
  });
});

describe('sessionInterceptor', () => {
  it('un 401 avec notre jeton oublie la session et renvoie vers /connexion', async () => {
    const { http, serveur, auth, router } = await preparer(true);
    await router.navigateByUrl('/moi/marque-pages');

    const appel = firstValueFrom(http.get(`${API}/app/moi/marque-pages`)).catch(() => 'refusé');
    serveur
      .expectOne(`${API}/app/moi/marque-pages`)
      .flush(
        { erreurs: [{ code: 'ERR_UNAUTHENTICATED', champ: null, message: 'Connectez-vous.' }] },
        { status: 401, statusText: 'Unauthorized' },
      );

    expect(await appel).toBe('refusé'); // l'erreur continue jusqu'à l'appelant
    // La redirection part sans être attendue par l'intercepteur : on laisse le routeur finir
    await new Promise((fin) => setTimeout(fin));
    expect(auth.connecte()).toBe(false);
    expect(localStorage.getItem('babel.jeton')).toBeNull();
    expect(router.url).toBe('/connexion?retour=%2Fmoi%2Fmarque-pages&expiree=1');
  });

  it('un 401 sans jeton (mauvais mot de passe) ne change pas de page', async () => {
    const { auth, serveur, router } = await preparer(false);

    const connexion = auth.connecter({ email: 'x@example.com', mot_de_passe: 'mauvais1' });
    serveur.expectOne(`${API}/app/auth/connexion`).flush(
      {
        erreurs: [
          { code: 'ERR_INVALID_CREDENTIALS', champ: null, message: 'Identifiants incorrects.' },
        ],
      },
      { status: 401, statusText: 'Unauthorized' },
    );

    await expect(connexion).rejects.toBeTruthy();
    expect(router.url).toBe('/');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
