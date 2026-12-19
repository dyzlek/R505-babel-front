import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../http/api-url';
import { Auth } from './auth';
import { Connexion } from './connexion';
import { Inscription } from './inscription';

@Component({ template: '' })
class PageVide {}

const API = 'http://api.test/api/v1';
const SESSION = {
  jeton: 'jeton-de-lucie',
  type: 'Bearer',
  utilisateur: {
    id: 1,
    pseudo: 'lucie',
    email: 'lucie@example.com',
    role: 'membre',
    cree_le: '2026-12-01T10:00:00Z',
  },
};

async function ouvrir<T>(composant: Type<T>, retour?: string) {
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: PageVide }]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: API },
    ],
  });

  const fixture = TestBed.createComponent(composant);
  fixture.componentRef.setInput('retour', retour);
  await fixture.whenStable();
  const page = fixture.nativeElement as HTMLElement;

  const remplir = (valeurs: Record<string, string>) => {
    for (const [id, valeur] of Object.entries(valeurs)) {
      const champ = page.querySelector(`#${id}`) as HTMLInputElement;
      champ.value = valeur;
      champ.dispatchEvent(new Event('input'));
    }
    page.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    // tick() : la requête attend une réponse que le test n'a pas encore donnée
    TestBed.tick();
  };

  return {
    fixture,
    page,
    remplir,
    serveur: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
  };
}

const erreur = (code: string, champ: string | null, message: string) => ({
  erreurs: [{ code, champ, message }],
});

describe('Connexion', () => {
  it('ouvre la session et revient à la page demandée', async () => {
    const { fixture, remplir, serveur, router } = await ouvrir(Connexion, '/moi');

    remplir({ email: 'lucie@example.com', mot_de_passe: 'secret123' });
    const requete = serveur.expectOne(`${API}/app/auth/connexion`);
    expect(requete.request.body).toEqual({ email: 'lucie@example.com', mot_de_passe: 'secret123' });
    requete.flush(SESSION);
    await fixture.whenStable();

    expect(TestBed.inject(Auth).membre()?.pseudo).toBe('lucie');
    expect(router.url).toBe('/moi');
  });

  it('dit que le compte est suspendu (403), sans ouvrir de session', async () => {
    const { fixture, page, remplir, serveur, router } = await ouvrir(Connexion);

    remplir({ email: 'lucie@example.com', mot_de_passe: 'secret123' });
    serveur
      .expectOne(`${API}/app/auth/connexion`)
      .flush(erreur('ERR_ACCOUNT_SUSPENDED', null, 'Ce compte est suspendu.'), {
        status: 403,
        statusText: 'Forbidden',
      });
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Ce compte est suspendu.');
    expect(TestBed.inject(Auth).connecte()).toBe(false);
    expect(router.url).toBe('/');
  });

  it("n'appelle pas le serveur si un champ est vide", async () => {
    const { fixture, page, remplir } = await ouvrir(Connexion);

    remplir({ email: '', mot_de_passe: '' });
    await fixture.whenStable();

    expect(page.querySelector('#email-erreur')?.textContent).toContain('Indiquez votre email.');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});

describe('Inscription', () => {
  const VALIDE = { pseudo: 'lucie', email: 'lucie@example.com', mot_de_passe: 'secret123' };

  it('dit que les inscriptions sont fermées (403)', async () => {
    const { fixture, page, remplir, serveur } = await ouvrir(Inscription);

    remplir(VALIDE);
    serveur
      .expectOne(`${API}/app/auth/inscription`)
      .flush(erreur('ERR_REGISTRATION_CLOSED', null, 'Les inscriptions sont fermées.'), {
        status: 403,
        statusText: 'Forbidden',
      });
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Les inscriptions sont fermées.',
    );
  });

  it("met l'email déjà pris (409) sous le champ email", async () => {
    const { fixture, page, remplir, serveur } = await ouvrir(Inscription);

    remplir(VALIDE);
    serveur
      .expectOne(`${API}/app/auth/inscription`)
      .flush(erreur('ERR_ALREADY_EXISTS', 'email', 'Un compte utilise déjà cet email.'), {
        status: 409,
        statusText: 'Conflict',
      });
    await fixture.whenStable();

    expect(page.querySelector('#email-erreur')?.textContent).toContain(
      'Un compte utilise déjà cet email.',
    );
    expect(page.querySelector('#email')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('prévient avant envoi : mot de passe trop court, email mal formé', async () => {
    const { fixture, page, remplir } = await ouvrir(Inscription);

    remplir({ pseudo: 'lucie', email: 'pas-un-email', mot_de_passe: 'court' });
    await fixture.whenStable();

    expect(page.querySelector('#email-erreur')?.textContent).toContain("n'a pas la bonne forme");
    expect(page.querySelector('#mot_de_passe-erreur')?.textContent).toContain('8 caractères');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
