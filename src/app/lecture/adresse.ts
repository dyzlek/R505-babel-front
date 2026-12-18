// Une adresse de page : <hexagone>-w<mur>-s<étagère>-v<volume>:<page>.
// Le front ne la valide pas (c'est le travail du serveur, F5) : il la découpe seulement
// pour l'afficher lisiblement. Une adresse qui n'a pas cette forme donne null.
export interface Emplacement {
  hexagone: string;
  mur: number;
  etagere: number;
  volume: number;
  page: number;
}

const FORME = /^([0-9a-z]+)-w(\d+)-s(\d+)-v(\d+):(\d+)$/;

export function decouperAdresse(adresse: string): Emplacement | null {
  const morceaux = FORME.exec(adresse);

  if (morceaux === null) {
    return null;
  }

  const [, hexagone, mur, etagere, volume, page] = morceaux;

  return {
    hexagone,
    mur: Number(mur),
    etagere: Number(etagere),
    volume: Number(volume),
    page: Number(page),
  };
}
