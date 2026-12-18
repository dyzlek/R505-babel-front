import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

// La coquille se teste par ce qu'elle affiche
describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('affiche la barre de navigation, la zone des pages et le pied de page', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('nav[aria-label="Navigation principale"]')).not.toBeNull();
    expect(page.querySelector('main router-outlet')).not.toBeNull();
    expect(page.querySelector('footer')?.textContent).toContain('Bibliothèque de Babel');
  });
});
