import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../auth/auth';

// Le coin du compte, dans la barre du haut : « Connexion » pour un visiteur, le pseudo pour
// un membre. Le serveur (SSR) ne voit pas le jeton, rangé dans le navigateur : il dessine
// toujours « Connexion ». Ce composant est donc posé avec ngSkipHydration dans la barre :
// le navigateur le redessine au lieu de réutiliser le HTML du serveur, qui ne correspond pas.
@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-menu-compte',
  template: `
    @if (auth.membre(); as membre) {
      <!-- truncate (overflow: hidden) sur le span et pas sur le lien : sur le lien, il couperait
           aussi le trait rouge de la page en cours, dessiné sous le texte -->
      <a
        routerLink="/moi"
        routerLinkActive="trait-actif"
        ariaCurrentWhenActive="page"
        class="text-lg hover:vague"
        [title]="'Mon compte : ' + membre.pseudo"
        ><span class="inline-block max-w-40 truncate align-bottom sm:max-w-60">{{
          membre.pseudo
        }}</span></a
      >
    } @else {
      <a
        routerLink="/connexion"
        routerLinkActive="trait-actif"
        ariaCurrentWhenActive="page"
        class="text-lg hover:vague"
        >Connexion</a
      >
    }
  `,
})
export class MenuCompte {
  protected readonly auth = inject(Auth);
}
