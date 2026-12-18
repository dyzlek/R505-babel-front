import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../http/api-url';
import { BoutonHasard } from './bouton-hasard';

@Component({ template: '' })
class PageVide {}

function ouvrir() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'pages/:adresse', component: PageVide }]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: 'http://api.test' },
    ],
  });

  const fixture = TestBed.createComponent(BoutonHasard);
  TestBed.tick();
  const page = fixture.nativeElement as HTMLElement;

  return {
    fixture,
    page,
    bouton: page.querySelector('button') as HTMLButtonElement,
    http: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
  };
}

describe('BoutonHasard', () => {
  it('ouvre la page tirée par le serveur', async () => {
    const { fixture, bouton, http, router } = ouvrir();

    bouton.click();
    TestBed.tick();
    // Pendant le tirage, le bouton est désactivé : pas de double clic
    expect(bouton.disabled).toBe(true);
    expect(bouton.textContent).toContain('Tirage');

    http
      .expectOne('http://api.test/app/hasard')
      .flush({ bibliotheque: 'dylan-babel', adresse: 'k-w2-s3-v17:204' });
    await fixture.whenStable();

    expect(router.url).toBe('/pages/k-w2-s3-v17:204');
    expect(bouton.disabled).toBe(false);
  });

  it("affiche l'erreur sans changer de page quand le serveur refuse (429)", async () => {
    const { fixture, page, bouton, http, router } = ouvrir();

    bouton.click();
    TestBed.tick();
    http
      .expectOne('http://api.test/app/hasard')
      .flush(
        { erreurs: [{ code: 'ERR_TOO_MANY_REQUESTS', champ: null, message: 'Trop de requêtes.' }] },
        { status: 429, statusText: 'Too Many Requests' },
      );
    await fixture.whenStable();

    expect(router.url).toBe('/');
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Trop de requêtes.');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
