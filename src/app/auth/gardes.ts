import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

// Les pages de membre : un visiteur est envoyé vers /connexion, avec l'adresse où revenir.
// Une garde ne protège rien : elle évite d'afficher une page vide. C'est l'API qui refuse
// (401 sans jeton valable), quoi qu'on fasse dans le navigateur.
export const membreConnecte: CanActivateFn = (_route, etat) =>
  inject(Auth).connecte()
    ? true
    : inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: etat.url } });

// /connexion et /inscription n'ont pas de sens pour un membre déjà connecté
export const visiteur: CanActivateFn = () =>
  inject(Auth).connecte() ? inject(Router).createUrlTree(['/moi']) : true;

// L'adresse où revenir après la connexion. Seulement un chemin de notre site : « //site.com »,
// « /\site.com » (le navigateur lit \ comme /) ou « https://… » feraient de /connexion une
// porte de sortie vers n'importe quel site (redirection ouverte).
export function retourSur(retour: string | undefined): string {
  return retour && /^\/(?![/\\])/.test(retour) ? retour : '/';
}
