import { TestBed } from '@angular/core/testing';
import { Accueil } from './accueil';

describe('Accueil', () => {
  it('présente la bibliothèque et ses trois usages', async () => {
    const fixture = TestBed.createComponent(Accueil);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('h1')?.textContent).toContain('Bibliothèque de Babel');
    // Le croquis est décoratif : caché aux lecteurs d'écran
    expect(page.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    const etiquettes = [...page.querySelectorAll('svg text')].map((t) => t.textContent?.trim());
    expect(etiquettes).toEqual(['lire', 'chercher', 'garder']);
  });
});
