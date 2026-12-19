import { HttpClient, HttpContext, HttpContextToken, HttpErrorResponse } from '@angular/common/http';
import { PLATFORM_ID, Service, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../http/api-url';
import type { Schema, Session, Utilisateur } from '../http/schemas';

// Où le jeton est rangé entre deux visites
const CLE_JETON = 'babel.jeton';

// Une requête marquée ainsi ne renvoie pas vers /connexion sur un 401 (voir session-interceptor).
// Sert au démarrage et à la déconnexion : un jeton périmé n'est pas une raison de changer de page.
export const SANS_REDIRECTION = new HttpContextToken<boolean>(() => false);

// L'état de connexion, et le seul endroit qui le modifie (M1, V19).
//
// Le contrat impose un jeton Bearer, pas un cookie de session. On le garde dans un signal (pour
// l'affichage) et dans le localStorage (pour le retrouver au prochain chargement).
// Le risque du localStorage : un script injecté (XSS) peut le lire. Angular échappe tout ce qu'il
// affiche, et on n'utilise jamais innerHTML : c'est ce qui protège le jeton.
@Service()
export class Auth {
  private readonly api = inject(API_URL);
  private readonly http = inject(HttpClient);
  // Le rendu serveur (SSR) n'a ni localStorage ni jeton : il affiche toujours un visiteur
  private readonly navigateur = isPlatformBrowser(inject(PLATFORM_ID));

  // Privés en écriture : les composants lisent, seul ce service écrit
  private readonly jetonCourant = signal<string | null>(null);
  private readonly membreCourant = signal<Utilisateur | null>(null);

  readonly jeton = this.jetonCourant.asReadonly();
  readonly membre = this.membreCourant.asReadonly();
  readonly connecte = computed(() => this.membreCourant() !== null);

  // Au démarrage (provideAppInitializer) : le jeton gardé est-il encore bon ? Seul le serveur
  // le sait, d'où GET /app/moi avant le premier affichage.
  async restaurer(): Promise<void> {
    if (!this.navigateur) {
      return;
    }

    const jeton = localStorage.getItem(CLE_JETON);

    if (!jeton) {
      return;
    }

    this.jetonCourant.set(jeton);

    try {
      const membre = await firstValueFrom(
        this.http.get<Utilisateur>(`${this.api}/app/moi`, {
          context: new HttpContext().set(SANS_REDIRECTION, true),
        }),
      );
      this.membreCourant.set(membre);
    } catch (erreur) {
      // 401 : jeton révoqué ou périmé, on l'oublie. Serveur éteint : on garde le jeton pour la
      // prochaine fois, mais on affiche un visiteur (on ne sait pas qui c'est).
      if (erreur instanceof HttpErrorResponse && erreur.status === 401) {
        this.oublier();
      }
    }
  }

  async connecter(demande: Schema<'DemandeConnexion'>): Promise<void> {
    this.ouvrir(
      await firstValueFrom(this.http.post<Session>(`${this.api}/app/auth/connexion`, demande)),
    );
  }

  async inscrire(demande: Schema<'DemandeInscription'>): Promise<void> {
    this.ouvrir(
      await firstValueFrom(this.http.post<Session>(`${this.api}/app/auth/inscription`, demande)),
    );
  }

  // Révoque le jeton côté serveur (sinon il resterait valable), puis l'oublie ici,
  // même si le serveur ne répond pas : la personne a demandé à partir.
  async deconnecter(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<void>(`${this.api}/app/auth/deconnexion`, null, {
          context: new HttpContext().set(SANS_REDIRECTION, true),
        }),
      );
    } catch {
      // Rien à faire : on oublie la session quand même
    } finally {
      this.oublier();
    }
  }

  oublier(): void {
    this.jetonCourant.set(null);
    this.membreCourant.set(null);

    if (this.navigateur) {
      localStorage.removeItem(CLE_JETON);
    }
  }

  private ouvrir(session: Session): void {
    localStorage.setItem(CLE_JETON, session.jeton);
    this.jetonCourant.set(session.jeton);
    this.membreCourant.set(session.utilisateur);
  }
}
