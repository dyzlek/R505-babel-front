import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { API_URL } from '../http/api-url';
import { ChercherTexte } from './chercher-texte';

@Component({ template: '' })
class PageVide {}

const URL_RECHERCHE = 'http://api.test/app/recherches';

async function ouvrir() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'pages/:adresse', component: PageVide }]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: 'http://api.test' },
    ],
  });

  const fixture = TestBed.createComponent(ChercherTexte);
  await fixture.whenStable();

  const page = fixture.nativeElement as HTMLElement;
  const envoyer = (texte: string, mode: 'exact' | 'bruit' = 'exact') => {
    const champ = page.querySelector('textarea') as HTMLTextAreaElement;
    champ.value = texte;
    champ.dispatchEvent(new Event('input'));
    const choix = page.querySelector(`input[value="${mode}"]`) as HTMLInputElement;
    choix.click();
    page.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    // tick() et pas whenStable() : la requête attend une réponse que le test n'a pas encore donnée
    TestBed.tick();
  };

  return {
    fixture,
    page,
    envoyer,
    http: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
  };
}

describe('ChercherTexte', () => {
  it("envoie le texte tel quel et ouvre la page trouvée, texte normalisé dans l'URL", async () => {
    const { fixture, envoyer, http, router } = await ouvrir();

    envoyer("L'Aleph, Borges", 'bruit');
    const requete = http.expectOne(URL_RECHERCHE);
    // Le front ne normalise pas : c'est le travail du serveur (F3)
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body).toEqual({ texte: "L'Aleph, Borges", mode: 'bruit' });

    requete.flush({
      bibliotheque: 'dylan-babel',
      texte_normalise: 'l aleph, borges',
      mode: 'bruit',
      adresse: 'k-w2-s3-v17:204',
    });
    await fixture.whenStable();

    expect(router.url).toBe('/pages/k-w2-s3-v17:204?texte=l%20aleph,%20borges');
  });

  it("affiche sous le champ l'erreur du serveur (ERR_EMPTY_QUERY), sans changer de page", async () => {
    const { fixture, page, envoyer, http, router } = await ouvrir();

    envoyer('?!');
    http.expectOne(URL_RECHERCHE).flush(
      {
        erreurs: [
          { code: 'ERR_EMPTY_QUERY', champ: 'texte', message: 'Le texte recherché est vide.' },
        ],
      },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    await fixture.whenStable();

    expect(router.url).toBe('/');
    expect(page.querySelector('#texte-erreur')?.textContent).toContain(
      'Le texte recherché est vide.',
    );
    expect(page.querySelector('textarea')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('refuse un champ vide sans appeler le serveur', async () => {
    const { fixture, page, envoyer } = await ouvrir();

    envoyer('');
    await fixture.whenStable();

    expect(page.querySelector('#texte-erreur')?.textContent).toContain('Écrivez le texte');
  });

  it('dit quand le serveur ne répond pas', async () => {
    const { fixture, page, envoyer, http } = await ouvrir();

    envoyer('babel');
    http.expectOne(URL_RECHERCHE).error(new ProgressEvent('error'), { status: 0 });
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Le serveur ne répond pas');
  });

  // Aucune requête oubliée : « refuse un champ vide » vérifie ainsi qu'aucun appel n'est parti
  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
