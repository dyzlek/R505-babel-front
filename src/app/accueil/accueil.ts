import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BoutonHasard } from '../lecture/bouton-hasard';
import { OuvrirAdresse } from '../lecture/ouvrir-adresse';

// La page d'accueil : elle présente la bibliothèque avec un croquis de ses trois usages,
// comme une page de cahier, et permet d'ouvrir une page par son adresse.
@Component({
  imports: [BoutonHasard, OuvrirAdresse, RouterLink],
  selector: 'app-accueil',
  templateUrl: './accueil.html',
})
export class Accueil {
  // La première page de la bibliothèque (hexagone 0, mur 1, étagère 1, volume 1)
  protected readonly premiereAdresse = '0-w1-s1-v1:1';
}
