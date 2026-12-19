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

// La page demande aussi GET /app/infos, pour le dernier hexagone (F6).
// Par défaut, une bibliothèque d'essai assez grande pour contenir l'hexagone « babel ».
function ouvrir(adresse: string, dernierHexagone = '100000', texte?: string) {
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
  // ?texte= de l'URL, posé par la recherche
  fixture.componentRef.setInput('texte', texte);
  // tick() et pas whenStable() : whenStable() attendrait la réponse, que le test n'a pas encore donnée
  TestBed.tick();

  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne('http://api.test/app/infos')
    .flush({ constantes: { dernier_hexagone: dernierHexagone } });

  return {
    fixture,
    http,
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

  it('affiche les 3 200 caractères, sans en couper ni en corriger aucun', async () => {
    const { fixture, page, http } = ouvrir(ADRESSE);
    // Des espaces en série et en bout de « ligne » : ils doivent tous rester
    const texte = 'ab  '.repeat(800);

    http.expectOne(URL_PAGE).flush({ bibliotheque: 'dylan-babel', adresse: ADRESSE, texte });
    await fixture.whenStable();

    expect(page.querySelector('pre')?.textContent).toBe(texte);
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

  it('propose les pages voisines, calculées dans le navigateur', async () => {
    const { fixture, page, http } = ouvrir(ADRESSE);

    http
      .expectOne(URL_PAGE)
      .flush({ bibliotheque: 'dylan-babel', adresse: ADRESSE, texte: 'a'.repeat(3200) });
    await fixture.whenStable();

    const lien = (nom: string) =>
      page.querySelector(`nav a[aria-label="${nom}"]`)?.getAttribute('href') ??
      [...page.querySelectorAll('nav a')]
        .find((a) => a.textContent?.includes(nom))
        ?.getAttribute('href');

    expect(lien('Page précédente')).toBe('/pages/babel-w2-s3-v17:203');
    expect(lien('Page suivante')).toBe('/pages/babel-w2-s3-v17:205');
    expect(lien('Volume suivant')).toBe('/pages/babel-w2-s3-v18:204');
    expect(lien('Hexagone précédent')).toBe('/pages/babek-w2-s3-v17:204');
  });

  it("n'offre aucun lien vers l'avant sur la toute dernière page", async () => {
    const { fixture, page, http } = ouvrir('zz-w1-s1-v1:1', 'zz');

    http
      .expectOne('http://api.test/app/pages/zz-w1-s1-v1%3A1')
      .flush({ bibliotheque: 'dylan-babel', adresse: 'zz-w1-s1-v1:1', texte: 'a'.repeat(3200) });
    await fixture.whenStable();

    const nav = page.querySelector('nav[aria-label="Pages voisines"]');
    expect(nav?.textContent).toContain('Dernière page');
    expect(nav?.querySelector('a[rel="next"]')).toBeNull();
    expect(nav?.querySelector('a[rel="prev"]')?.getAttribute('href')).toBe(
      '/pages/zy-w4-s5-v32:410',
    );
  });

  it("surligne le texte cherché et le montre tel que le serveur l'a converti (V6, V7)", async () => {
    const texteCherche = 'l aleph';
    const { fixture, page, http } = ouvrir(ADRESSE, '100000', texteCherche);
    const texte = 'l aleph' + ' '.repeat(100) + 'l aleph' + 'x'.repeat(3200 - 114);

    http.expectOne(URL_PAGE).flush({ bibliotheque: 'dylan-babel', adresse: ADRESSE, texte });
    await fixture.whenStable();

    const marques = [...page.querySelectorAll('pre mark')].map((m) => m.textContent);
    expect(marques).toEqual(['l aleph', 'l aleph']);
    // Le surlignage n'ajoute ni ne retire aucun caractère
    expect(page.querySelector('pre')?.textContent).toBe(texte);
    expect(page.textContent).toContain('« l aleph »');
    expect(page.textContent).toContain('Trouvé 2 fois');
  });

  it("sans texte cherché, rien n'est surligné", async () => {
    const { fixture, page, http } = ouvrir(ADRESSE);

    http
      .expectOne(URL_PAGE)
      .flush({ bibliotheque: 'dylan-babel', adresse: ADRESSE, texte: 'a'.repeat(3200) });
    await fixture.whenStable();

    expect(page.querySelector('pre mark')).toBeNull();
    expect(page.textContent).not.toContain('Texte cherché');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
