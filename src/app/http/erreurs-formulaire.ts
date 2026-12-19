import { HttpErrorResponse } from '@angular/common/http';
import type { FieldTree, ValidationError } from '@angular/forms/signals';
import { estReponseErreur, messagesErreur } from './erreurs-api';

export interface ErreursTriees {
  // À rendre par l'action du formulaire : Signal Forms les affiche sous le champ visé
  parChamp: ValidationError.WithOptionalFieldTree[];
  // Le reste (serveur éteint, quota, inscriptions fermées...) : à afficher pour tout le formulaire
  generales: string[];
}

// Trie les erreurs d'un appel à l'API. Le contrat nomme le champ en cause (`champ`) : s'il
// correspond à un champ du formulaire, l'erreur va dessous. C'est pourquoi les formulaires
// gardent les noms de champs du contrat (mot_de_passe, pas password).
export function trierErreurs(
  erreur: unknown,
  champs: Partial<Record<string, FieldTree<unknown>>>,
): ErreursTriees {
  if (!(erreur instanceof HttpErrorResponse) || !estReponseErreur(erreur.error)) {
    return { parChamp: [], generales: messagesErreur(erreur) };
  }

  const tri: ErreursTriees = { parChamp: [], generales: [] };

  for (const e of erreur.error.erreurs) {
    const champ = e.champ === null ? undefined : champs[e.champ];

    if (champ) {
      tri.parChamp.push({ kind: e.code, message: e.message, fieldTree: champ });
    } else {
      tri.generales.push(e.message);
    }
  }

  return tri;
}
