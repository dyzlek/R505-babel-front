import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../http/api-url';
import type { PageLue } from '../http/schemas';
import { Lecture } from './lecture';

const ADRESSE = 'babel-w2-s3-v17:204';
// Le « : » est encodé : l'adresse passe telle quelle jusqu'au serveur
const URL_PAGE = 'http://api.test/app/pages/babel-w2-s3-v17%3A204';

function ouvrir(adresse: string) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      // Une fausse adresse d'API : aucune requête ne part pour de vrai
      { provide: API_URL, useValue: 'http://api.test' },
    ],
  });

  const fixture = TestBed.createComponent(Lecture);
  fixture.componentRef.setInput('adresse', adresse);
  // tick() et pas whenStable() : whenStable() attendrait la réponse, que le test n'a pas encore donnée
  TestBed.tick();

  return {
    fixture,
    http: TestBed.inject(HttpTestingController),
    page: fixture.nativeElement as HTMLElement,
  };
}

describe('Lecture', () => {
  it("affiche l'emplacement et des lignes fantômes pendant le chargement", async () => {
    const { page, http } = ouvrir(ADRESSE);

    expect(page.querySelector('h1')?.textContent).toContain('Page 204');
    expect(page.textContent).toContain('mur 2 · étagère 3 · volume 17');
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Chargement');

    http.expectOne(URL_PAGE);
  });

  it('affiche le texte en 40 lignes de 80 caractères', async () => {
    const { fixture, page, http } = ouvrir(ADRESSE);
    const lue: Partial<PageLue> = {
      bibliotheque: 'dylan-babel',
      adresse: ADRESSE,
      texte: 'ab'.repeat(1600),
    };

    http.expectOne(URL_PAGE).flush(lue);
    await fixture.whenStable();

    const lignes = page.querySelector('pre')?.textContent?.split('\n') ?? [];
    expect(lignes).toHaveLength(40);
    expect(lignes[0]).toHaveLength(80);
    expect(page.textContent).toContain('Bibliothèque dylan-babel');
  });

  it('affiche le message du serveur pour une adresse hors limites (404)', async () => {
    const { fixture, page, http } = ouvrir('0-w9-s1-v1:1');

    http
      .expectOne('http://api.test/app/pages/0-w9-s1-v1%3A1')
      .flush(
        { erreurs: [{ code: 'ERR_OUT_OF_BOUNDS', champ: 'mur', message: 'Le mur va de 1 à 4.' }] },
        { status: 404, statusText: 'Not Found' },
      );
    await fixture.whenStable();

    const alerte = page.querySelector('[role="alert"]');
    expect(alerte?.textContent).toContain("Cette page n'existe pas");
    expect(alerte?.textContent).toContain('Le mur va de 1 à 4.');
    // Réessayer ne changerait rien : l'adresse est fausse
    expect(alerte?.querySelector('button')).toBeNull();
  });

  it('propose de réessayer quand le serveur ne répond pas', async () => {
    const { fixture, page, http } = ouvrir(ADRESSE);

    http.expectOne(URL_PAGE).error(new ProgressEvent('error'), { status: 0 });
    await fixture.whenStable();

    const alerte = page.querySelector('[role="alert"]');
    expect(alerte?.textContent).toContain('ne répond pas');

    alerte?.querySelector('button')?.click();
    TestBed.tick();
    http.expectOne(URL_PAGE); // la requête repart
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
