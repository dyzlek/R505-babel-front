import { HttpErrorResponse } from '@angular/common/http';
import type { Erreur, ReponseErreur } from './schemas';

// Toute erreur de l'API a la même forme (contrat) : { erreurs: [{ code, champ, message }] }.
// Les types s'effacent à la compilation : ce que renvoie le serveur, il faut le vérifier
// pour de vrai, à l'exécution, avant de s'en servir comme d'une ReponseErreur.
export function estReponseErreur(valeur: unknown): valeur is ReponseErreur {
  if (typeof valeur !== 'object' || valeur === null || !('erreurs' in valeur)) {
    return false;
  }

  return Array.isArray(valeur.erreurs) && valeur.erreurs.every(estErreur);
}

function estErreur(valeur: unknown): valeur is Erreur {
  if (typeof valeur !== 'object' || valeur === null) {
    return false;
  }

  const { code, champ, message } = valeur as Record<string, unknown>;

  return (
    typeof code === 'string' &&
    code.startsWith('ERR_') &&
    (champ === null || typeof champ === 'string') &&
    typeof message === 'string'
  );
}

// Des phrases à afficher à partir de n'importe quelle erreur d'un appel à l'API.
// Le serveur écrit déjà des messages en français : on les reprend tels quels.
export function messagesErreur(erreur: unknown): string[] {
  if (!(erreur instanceof HttpErrorResponse)) {
    return ["Une erreur inattendue s'est produite."];
  }

  if (erreur.status === 0) {
    return ["Le serveur ne répond pas. Vérifiez que l'API est lancée."];
  }

  if (estReponseErreur(erreur.error)) {
    return erreur.error.erreurs.map((e) => e.message);
  }

  if (erreur.status === 429) {
    return ['Trop de requêtes. Patientez un instant avant de réessayer.'];
  }

  return [`Une erreur est survenue (code ${erreur.status}).`];
}
