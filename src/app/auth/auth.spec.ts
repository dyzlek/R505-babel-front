import { PLATFORM_ID } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../http/api-url';
import { Auth } from './auth';
import { authInterceptor, sessionInterceptor } from './intercepteurs';
import { retourSur } from './gardes';

const API = 'http://api.test/api/v1';
const MEMBRE = {
  id: 1,
  pseudo: 'lucie',
  email: 'lucie@example.com',
  role: 'membre',
  cree_le: '2026-12-01T10:00:00Z',
};

function preparer(plateforme = 'browser') {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([authInterceptor, sessionInterceptor])),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: API },
      { provide: PLATFORM_ID, useValue: plateforme },
    ],
  });

  return { auth: TestBed.inject(Auth), serveur: TestBed.inject(HttpTestingController) };
}

describe('Auth', () => {
  beforeEach(() => localStorage.clear());

  it('restaure la session au démarrage si le serveur reconnaît le jeton', async () => {
    localStorage.setItem('babel.jeton', 'jeton-garde');
    const { auth, serveur } = preparer();

    const restauration = auth.restaurer();
    const requete = serveur.expectOne(`${API}/app/moi`);
    expect(requete.request.headers.get('Authorization')).toBe('Bearer jeton-garde');
    requete.flush(MEMBRE);
    await restauration;

    expect(auth.membre()?.pseudo).toBe('lucie');
  });

  it('oublie un jeton que le serveur refuse (401)', async () => {
    localStorage.setItem('babel.jeton', 'jeton-revoque');
    const { auth, serveur } = preparer();

    const restauration = auth.restaurer();
    serveur
      .expectOne(`${API}/app/moi`)
      .flush(
        { erreurs: [{ code: 'ERR_UNAUTHENTICATED', champ: null, message: 'Connectez-vous.' }] },
        { status: 401, statusText: 'Unauthorized' },
      );
    await restauration;

    expect(auth.connecte()).toBe(false);
    expect(localStorage.getItem('babel.jeton')).toBeNull();
  });

  it("garde le jeton si le serveur ne répond pas : ce n'est pas un refus", async () => {
    localStorage.setItem('babel.jeton', 'jeton-garde');
    const { auth, serveur } = preparer();

    const restauration = auth.restaurer();
    serveur.expectOne(`${API}/app/moi`).error(new ProgressEvent('error'), { status: 0 });
    await restauration;

    expect(auth.connecte()).toBe(false);
    expect(localStorage.getItem('babel.jeton')).toBe('jeton-garde');
  });

  it("ne demande rien côté serveur (SSR) : pas de localStorage, c'est un visiteur", async () => {
    const { auth } = preparer('server');

    await auth.restaurer();

    expect(auth.connecte()).toBe(false);
  });

  it('la déconnexion révoque le jeton côté serveur puis oublie la session', async () => {
    const { auth, serveur } = preparer();
    const connexion = auth.connecter({ email: MEMBRE.email, mot_de_passe: 'secret123' });
    serveur
      .expectOne(`${API}/app/auth/connexion`)
      .flush({ jeton: 'jeton-de-lucie', type: 'Bearer', utilisateur: MEMBRE });
    await connexion;
    expect(localStorage.getItem('babel.jeton')).toBe('jeton-de-lucie');

    const deconnexion = auth.deconnecter();
    const requete = serveur.expectOne(`${API}/app/auth/deconnexion`);
    expect(requete.request.headers.get('Authorization')).toBe('Bearer jeton-de-lucie');
    requete.flush(null, { status: 204, statusText: 'No Content' });
    await deconnexion;

    expect(auth.connecte()).toBe(false);
    expect(localStorage.getItem('babel.jeton')).toBeNull();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});

describe('retourSur', () => {
  it('accepte un chemin de notre site, refuse tout autre site', () => {
    expect(retourSur('/moi')).toBe('/moi');
    expect(retourSur('/pages/0-w1-s1-v1:1?texte=babel')).toBe('/pages/0-w1-s1-v1:1?texte=babel');
    expect(retourSur(undefined)).toBe('/');
    expect(retourSur('https://site-pirate.com')).toBe('/');
    expect(retourSur('//site-pirate.com')).toBe('/');
    expect(retourSur('/\\site-pirate.com')).toBe('/');
  });
});
