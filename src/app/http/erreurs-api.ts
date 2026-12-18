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
