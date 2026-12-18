import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './layout/navbar/navbar';
import { FiltresCrayon } from './ui/filtres-crayon/filtres-crayon';

// La coquille : la barre du haut, la page choisie par le routeur, le pied de page
@Component({
  imports: [RouterOutlet, Navbar, FiltresCrayon],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
