import { depuisBase36, voisine, type Niveau, type Sens } from './voisine';

// Un dernier hexagone d'essai, court pour que les tests restent lisibles.
// La vraie valeur (3 004 caractères) est testée à part, plus bas.
const DERNIER = 'zz';

const suivante = (adresse: string, niveau: Niveau = 'page') =>
  voisine(adresse, 'suivante', niveau, DERNIER);
const precedente = (adresse: string, niveau: Niveau = 'page') =>
  voisine(adresse, 'precedente', niveau, DERNIER);

describe('depuisBase36', () => {
  it('lit un nombre en base 36', () => {
    expect(depuisBase36('0')).toBe(0n);
    expect(depuisBase36('z')).toBe(35n);
    expect(depuisBase36('10')).toBe(36n);
    expect(depuisBase36('babel').toString(36)).toBe('babel');
  });

  it('refuse un caractère hors base 36', () => {
    expect(() => depuisBase36('A')).toThrow(RangeError);
  });
});

describe('voisine, niveau page', () => {
  it('passe à la page suivante dans le même volume', () => {
    expect(suivante('0-w1-s1-v1:1')).toEqual({ adresse: '0-w1-s1-v1:2' });
  });

  it('après la page 410 vient la page 1 du volume suivant', () => {
    expect(suivante('0-w1-s1-v1:410')).toEqual({ adresse: '0-w1-s1-v2:1' });
  });

  it("après le dernier volume vient l'étagère suivante, puis le mur suivant", () => {
    expect(suivante('0-w1-s1-v32:410')).toEqual({ adresse: '0-w1-s2-v1:1' });
    expect(suivante('0-w1-s5-v32:410')).toEqual({ adresse: '0-w2-s1-v1:1' });
  });

  it("la lecture ne s'arrête pas à la fin d'un hexagone", () => {
    expect(suivante('0-w4-s5-v32:410')).toEqual({ adresse: '1-w1-s1-v1:1' });
    expect(suivante('z-w4-s5-v32:410')).toEqual({ adresse: '10-w1-s1-v1:1' });
    expect(precedente('10-w1-s1-v1:1')).toEqual({ adresse: 'z-w4-s5-v32:410' });
  });

  it('pas de page avant la première : ERR_LIBRARY_LIMIT', () => {
    expect(precedente('0-w1-s1-v1:1')).toEqual({ erreur: 'ERR_LIBRARY_LIMIT' });
  });

  it('pas de page après la dernière, la seule du dernier hexagone', () => {
    expect(suivante('zy-w4-s5-v32:410')).toEqual({ adresse: 'zz-w1-s1-v1:1' });
    expect(suivante('zz-w1-s1-v1:1')).toEqual({ erreur: 'ERR_LIBRARY_LIMIT' });
  });
});

describe('voisine, niveaux supérieurs', () => {
  it('ne change pas les coordonnées plus fines', () => {
    expect(suivante('k-w2-s3-v17:204', 'volume')).toEqual({ adresse: 'k-w2-s3-v18:204' });
    expect(suivante('k-w2-s3-v17:204', 'etagere')).toEqual({ adresse: 'k-w2-s4-v17:204' });
    expect(suivante('k-w2-s3-v17:204', 'mur')).toEqual({ adresse: 'k-w3-s3-v17:204' });
    expect(suivante('k-w2-s3-v17:204', 'hexagone')).toEqual({ adresse: 'l-w2-s3-v17:204' });
  });

  it("fait les retenues : après le volume 32, le volume 1 de l'étagère suivante", () => {
    expect(suivante('0-w1-s1-v32:7', 'volume')).toEqual({ adresse: '0-w1-s2-v1:7' });
    expect(precedente('0-w1-s1-v1:7', 'volume')).toEqual({ erreur: 'ERR_LIBRARY_LIMIT' });
    expect(suivante('0-w4-s2-v3:4', 'mur')).toEqual({ adresse: '1-w1-s2-v3:4' });
  });

  it('un saut qui tombe au-delà du dernier hexagone est refusé', () => {
    // Le dernier hexagone n'a que w1-s1-v1:1 : même son volume 2 n'existe pas
    expect(suivante('zy-w1-s1-v1:1', 'hexagone')).toEqual({ adresse: 'zz-w1-s1-v1:1' });
    expect(suivante('zy-w1-s1-v1:2', 'hexagone')).toEqual({ erreur: 'ERR_LIBRARY_LIMIT' });
    expect(suivante('zz-w1-s1-v1:1', 'volume')).toEqual({ erreur: 'ERR_LIBRARY_LIMIT' });
  });
});

describe('voisine, garanties', () => {
  const adresses = ['0-w1-s1-v1:2', 'k-w2-s3-v17:204', '0-w4-s5-v32:410', 'zx-w3-s1-v9:1'];
  const niveaux: Niveau[] = ['page', 'volume', 'etagere', 'mur', 'hexagone'];

  it("precedente de suivante redonne l'adresse de départ", () => {
    for (const adresse of adresses) {
      for (const niveau of niveaux) {
        const apres = suivante(adresse, niveau);

        if ('adresse' in apres) {
          expect(precedente(apres.adresse, niveau)).toEqual({ adresse });
        }
      }
    }
  });

  it('marche avec le vrai dernier hexagone, de 3 004 caractères', () => {
    // Un hexagone de 3 004 « z » est au-delà du dernier (qui commence par 4) : il sert de borne
    const dernier = '4' + '0'.repeat(3003);
    const avant = '3' + 'z'.repeat(3003);
    const sens: Sens = 'suivante';

    expect(voisine(`${avant}-w4-s5-v32:410`, sens, 'page', dernier)).toEqual({
      adresse: `${dernier}-w1-s1-v1:1`,
    });
    expect(voisine(`${dernier}-w1-s1-v1:1`, sens, 'page', dernier)).toEqual({
      erreur: 'ERR_LIBRARY_LIMIT',
    });
  });
});
