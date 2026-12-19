import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BoutonHasard } from '../../lecture/bouton-hasard';
import { MenuCompte } from './menu-compte';

// La barre du haut, présente sur toutes les pages
@Component({
  imports: [RouterLink, RouterLinkActive, BoutonHasard, MenuCompte],
  selector: 'app-navbar',
  templateUrl: './navbar.html',
})
export class Navbar {}
