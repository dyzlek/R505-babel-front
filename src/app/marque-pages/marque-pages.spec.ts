import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../auth/auth';
import { authInterceptor } from '../auth/intercepteurs';
import { API_URL } from '../http/api-url';
import { BoutonGarder } from './bouton-garder';
import { MesMarquePages } from './mes-marque-pages';

@Component({ template: '' })
class PageVide {}

const API = 'http://api.test/api/v1';
const ADRESSE = 'k-w2-s3-v17:204';
const LISTE = `${API}/app/moi/marque-pages?lot=1&taille=20`;

// jsdom ne sait pas ouvrir une boîte de dialogue modale : on lui en donne une version minimale
// (ouvrir, fermer). On teste notre code, pas le navigateur.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});

async function preparer(connecte: boolean) {
  localStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: '**', component: PageVide }]),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: API },
    ],
  });
  const serveur = TestBed.inject(HttpTestingController);

  if (connecte) {
    const connexion = TestBed.inject(Auth).connecter({ email: 'l@example.com', mot_de_passe: 'x' });
    serveur.expectOne(`${API}/app/auth/connexion`).flush({
      jeton: 'jeton-de-lucie',
      type: 'Bearer',
      utilisateur: {
        id: '1',
        pseudo: 'lucie',
        email: 'l@example.com',
        role: 'membre',
        cree_le: '2026-12-01T10:00:00Z',
      },
    });
    await connexion;
  }

  return serveur;
}

// Laisse finir le travail en cours (réponse traitée, liste redemandée) sans attendre la
// stabilité : whenStable() attendrait aussi la réponse à la liste relue, que le test n'a pas
// encore donnée.
async function avancer() {
  await new Promise((fin) => setTimeout(fin));
  TestBed.tick();
}

const marquePage = (id: string, titre: string | null) => ({
  id,
  bibliotheque: 'dylan-babel',
  adresse: ADRESSE,
  titre,
  a_convertir: false,
  cree_le: '2026-12-19T10:00:00Z',
});

describe('BoutonGarder', () => {
  async function ouvrir(
    connecte: boolean,
    dejaGardee: { id: string; titre: string | null } | null = null,
  ) {
    const serveur = await preparer(connecte);
    const fixture = TestBed.createComponent(BoutonGarder);
    fixture.componentRef.setInput('adresse', ADRESSE);
    fixture.componentRef.setInput('bibliotheque', 'dylan-babel');
    fixture.componentRef.setInput('marquePage', dejaGardee);
    await fixture.whenStable();

    return { fixture, serveur, page: fixture.nativeElement as HTMLElement };
  }

  it('propose de se connecter à un visiteur', async () => {
    const { page } = await ouvrir(false);

    expect(page.querySelector('a')?.textContent).toContain('Connectez-vous');
    expect(page.querySelector('button')).toBeNull();
  });

  it('dit que la page est déjà gardée quand le serveur le sait', async () => {
    const { page } = await ouvrir(true, { id: '7', titre: null });

    expect(page.textContent).toContain('Page gardée.');
    expect(page.querySelector('button')).toBeNull();
  });

  it('garde la page au clic', async () => {
    const { fixture, serveur, page } = await ouvrir(true);

    page.querySelector('button')?.click();
    TestBed.tick();
    const requete = serveur.expectOne(`${API}/app/moi/marque-pages`);
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body).toEqual({ adresse: ADRESSE, bibliotheque: 'dylan-babel' });
    requete.flush(marquePage('7', null), { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(page.textContent).toContain('Page gardée.');
  });

  it('traduit le 409 ERR_ALREADY_EXISTS en message clair, sans erreur rouge', async () => {
    const { fixture, serveur, page } = await ouvrir(true);

    page.querySelector('button')?.click();
    TestBed.tick();
    serveur
      .expectOne(`${API}/app/moi/marque-pages`)
      .flush(
        { erreurs: [{ code: 'ERR_ALREADY_EXISTS', champ: 'adresse', message: 'Déjà gardée.' }] },
        { status: 409, statusText: 'Conflict' },
      );
    await fixture.whenStable();

    expect(page.textContent).toContain('Cette page est déjà dans vos marque-pages.');
    expect(page.querySelector('[role="alert"]')?.textContent?.trim()).toBe('');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});

describe('MesMarquePages', () => {
  async function ouvrir(elements = [marquePage('7', 'Ma phrase'), marquePage('8', null)]) {
    const serveur = await preparer(true);
    const fixture = TestBed.createComponent(MesMarquePages);
    TestBed.tick();
    serveur.expectOne(`${API}/app/infos`).flush({ identifiant: 'dylan-babel' });
    serveur.expectOne(LISTE).flush({ lot: 1, taille: 20, total: elements.length, elements });
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const bouton = (texte: string, rang = 0) =>
      [...page.querySelectorAll('button')].filter((b) => b.textContent?.includes(texte))[rang];

    return { fixture, serveur, page, bouton };
  }

  it('affiche les marque-pages, avec un lien vers chaque page', async () => {
    const { page } = await ouvrir();

    expect(page.textContent).toContain('2 pages gardées');
    expect(page.textContent).toContain('Ma phrase');
    expect(page.textContent).toContain('Sans titre');
    expect(page.querySelector('li a')?.getAttribute('href')).toBe(`/pages/${ADRESSE}`);
  });

  it("dit quand il n'y a encore rien", async () => {
    const { page } = await ouvrir([]);

    expect(page.textContent).toContain('Aucune page gardée');
  });

  it('renomme un marque-page ; un titre vidé devient null', async () => {
    const { fixture, serveur, page, bouton } = await ouvrir();

    bouton('Renommer').click();
    await fixture.whenStable();
    const champ = page.querySelector('#titre-7') as HTMLInputElement;
    expect(champ.value).toBe('Ma phrase');
    champ.value = '   ';
    champ.dispatchEvent(new Event('input'));
    page.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    TestBed.tick();

    const requete = serveur.expectOne(`${API}/app/moi/marque-pages/7`);
    expect(requete.request.method).toBe('PATCH');
    expect(requete.request.body).toEqual({ titre: null });
    requete.flush(marquePage('7', null));
    await avancer();
    // La liste est relue depuis le serveur
    serveur.expectOne(LISTE).flush({ lot: 1, taille: 20, total: 0, elements: [] });
    await fixture.whenStable();
  });

  it('retire un marque-page après confirmation', async () => {
    const { fixture, serveur, page, bouton } = await ouvrir();

    bouton('Retirer').click();
    await fixture.whenStable();
    const dialogue = page.querySelector('dialog') as HTMLDialogElement;
    expect(dialogue.open).toBe(true);
    expect(dialogue.textContent).toContain('« Ma phrase »');

    // Rien n'est parti avant la confirmation
    serveur.expectNone(`${API}/app/moi/marque-pages/7`);
    (dialogue.querySelector('.bouton-crayon') as HTMLButtonElement).click();
    TestBed.tick();

    const requete = serveur.expectOne(`${API}/app/moi/marque-pages/7`);
    expect(requete.request.method).toBe('DELETE');
    requete.flush(null, { status: 204, statusText: 'No Content' });
    await avancer();
    serveur
      .expectOne(LISTE)
      .flush({ lot: 1, taille: 20, total: 1, elements: [marquePage('8', null)] });
    await fixture.whenStable();

    expect(dialogue.open).toBe(false);
    expect(page.textContent).toContain('1 page gardée');
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());
});
