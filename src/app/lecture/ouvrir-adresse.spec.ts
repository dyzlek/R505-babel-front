import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { OuvrirAdresse } from './ouvrir-adresse';

@Component({ template: '' })
class PageVide {}

async function ouvrir() {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: 'pages/:adresse', component: PageVide }])],
  });

  const fixture = TestBed.createComponent(OuvrirAdresse);
  await fixture.whenStable();

  const page = fixture.nativeElement as HTMLElement;
  const champ = page.querySelector('input') as HTMLInputElement;
  const envoyer = async (valeur: string) => {
    champ.value = valeur;
    champ.dispatchEvent(new Event('input'));
    page.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };

  return { page, envoyer, router: TestBed.inject(Router) };
}

describe('OuvrirAdresse', () => {
  it("ouvre la page de l'adresse saisie", async () => {
    const { envoyer, router } = await ouvrir();

    await envoyer('babel-w2-s3-v17:204');

    expect(router.url).toBe('/pages/babel-w2-s3-v17:204');
  });

  it("refuse un champ vide et dit pourquoi, sans changer d'URL", async () => {
    const { page, envoyer, router } = await ouvrir();

    await envoyer('');

    expect(router.url).toBe('/');
    expect(page.querySelector('#adresse-erreur')?.textContent).toContain('Collez une adresse');
    expect(page.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });
});
