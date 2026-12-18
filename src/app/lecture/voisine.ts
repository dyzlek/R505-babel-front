import { decouperAdresse } from './adresse';

// F6 : voisine(adresse, sens, niveau), calculée dans le navigateur (ni moteur, ni clé, ni base).
//
// L'idée : une adresse est un nombre écrit avec des « chiffres » de bases différentes,
// comme une heure (h:min:s). Du plus fort au plus faible :
//   hexagone (sans limite) · mur (4) · étagère (5) · volume (32) · page (410).
// Passer à la page suivante, c'est ajouter 1 au chiffre des pages ; au volume suivant, ajouter 1
// au chiffre des volumes, sans toucher à la page. Les retenues font le reste : après la page 410
// vient la page 1 du volume suivant, après le volume 32 le volume 1 de l'étagère suivante, etc.
//
// L'hexagone peut compter 3 004 chiffres en base 36 : bien trop pour un Number (exact jusqu'à
// 2^53 seulement). Tout le calcul se fait donc en BigInt, des entiers sans limite de taille.

export type Sens = 'precedente' | 'suivante';
export type Niveau = 'page' | 'volume' | 'etagere' | 'mur' | 'hexagone';

export type Voisinage = { adresse: string } | { erreur: 'ERR_LIBRARY_LIMIT' };

const MURS = 4n;
const ETAGERES = 5n;
const VOLUMES = 32n;
const PAGES = 410n;

// Combien de pages on saute en avançant d'un cran à chaque niveau
const PAS: Record<Niveau, bigint> = {
  page: 1n,
  volume: PAGES,
  etagere: VOLUMES * PAGES,
  mur: ETAGERES * VOLUMES * PAGES,
  hexagone: MURS * ETAGERES * VOLUMES * PAGES, // 262 400 pages par hexagone
};

const CHIFFRES_36 = '0123456789abcdefghijklmnopqrstuvwxyz';

// BigInt ne sait pas lire la base 36 (BigInt('z') échoue) : on le fait chiffre par chiffre.
// Dans l'autre sens, toString(36) existe déjà.
export function depuisBase36(texte: string): bigint {
  let nombre = 0n;

  for (const caractere of texte) {
    const chiffre = CHIFFRES_36.indexOf(caractere);

    if (chiffre < 0) {
      throw new RangeError(`« ${caractere} » n'est pas un chiffre en base 36.`);
    }

    nombre = nombre * 36n + BigInt(chiffre);
  }

  return nombre;
}

// Le rang d'une page dans toute la bibliothèque : 0 pour 0-w1-s1-v1:1, puis 1, 2…
function rang(adresse: string): bigint {
  const e = decouperAdresse(adresse);

  // voisine part d'une adresse que le serveur vient de valider : sinon, c'est une erreur de code
  if (e === null) {
    throw new RangeError(`Adresse de page inattendue : ${adresse}`);
  }

  return (
    depuisBase36(e.hexagone) * PAS.hexagone +
    BigInt(e.mur - 1) * PAS.mur +
    BigInt(e.etagere - 1) * PAS.etagere +
    BigInt(e.volume - 1) * PAS.volume +
    BigInt(e.page - 1)
  );
}

// Le chemin inverse : du rang à l'adresse
function adresseDuRang(r: bigint): string {
  const page = (r % PAGES) + 1n;
  const volume = ((r / PAS.volume) % VOLUMES) + 1n;
  const etagere = ((r / PAS.etagere) % ETAGERES) + 1n;
  const mur = ((r / PAS.mur) % MURS) + 1n;
  const hexagone = r / PAS.hexagone; // division entière : BigInt arrondit vers zéro

  return `${hexagone.toString(36)}-w${mur}-s${etagere}-v${volume}:${page}`;
}

// dernierHexagone vient de GET /app/infos : il ne contient qu'une page, w1-s1-v1:1,
// qui est donc la toute dernière page de la bibliothèque.
export function voisine(
  adresse: string,
  sens: Sens,
  niveau: Niveau,
  dernierHexagone: string,
): Voisinage {
  const pas = sens === 'suivante' ? PAS[niveau] : -PAS[niveau];
  const nouveau = rang(adresse) + pas;
  const dernier = depuisBase36(dernierHexagone) * PAS.hexagone;

  if (nouveau < 0n || nouveau > dernier) {
    return { erreur: 'ERR_LIBRARY_LIMIT' };
  }

  return { adresse: adresseDuRang(nouveau) };
}
