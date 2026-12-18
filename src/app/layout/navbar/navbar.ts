import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

// La barre du haut, présente sur toutes les pages
@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  templateUrl: './navbar.html',
})
export class Navbar {}
