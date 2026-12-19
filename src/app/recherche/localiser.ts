// F4 (CDC) : les positions où un texte commence dans une page, de 0 à 3 199, dans l'ordre.
// Calculé dans le navigateur : il a déjà la page et le texte cherché, le serveur ne renvoie
// pas de position. Pas d'erreur possible : un texte absent donne une liste vide.
//
// « Toutes les occurrences » : y compris celles qui se chevauchent. Dans « aaa », « aa »
// commence en 0 et en 1. C'est pourquoi on avance d'un seul caractère après chaque trouvaille,
// et pas de la longueur du texte.
export function localiser(texte: string, page: string): number[] {
  const positions: number[] = [];

  if (texte === '') {
    return positions;
  }

  let position = page.indexOf(texte);

  while (position !== -1) {
    positions.push(position);
    position = page.indexOf(texte, position + 1);
  }

  return positions;
}

export interface Morceau {
  texte: string;
  surligne: boolean;
}

// La page découpée en morceaux, surlignés ou non, pour l'afficher (V7). Deux occurrences qui
// se chevauchent ou se touchent forment un seul morceau surligné. Recollés, les morceaux
// redonnent exactement la page : aucun caractère n'est ajouté ni perdu.
export function decouperPage(page: string, texte: string): Morceau[] {
  const positions = localiser(texte, page);
  const morceaux: Morceau[] = [];
  let curseur = 0;
  let index = 0;

  while (index < positions.length) {
    const debut = positions[index];
    let fin = debut + texte.length;

    // On absorbe les occurrences suivantes qui commencent avant la fin du morceau en cours
    while (index + 1 < positions.length && positions[index + 1] <= fin) {
      index++;
      fin = positions[index] + texte.length;
    }

    if (debut > curseur) {
      morceaux.push({ texte: page.slice(curseur, debut), surligne: false });
    }

    morceaux.push({ texte: page.slice(debut, fin), surligne: true });
    curseur = fin;
    index++;
  }

  if (curseur < page.length) {
    morceaux.push({ texte: page.slice(curseur), surligne: false });
  }

  return morceaux;
}
