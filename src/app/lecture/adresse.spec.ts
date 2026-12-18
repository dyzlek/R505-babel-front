import { decouperAdresse, enLignes } from './adresse';

describe('decouperAdresse', () => {
  it('découpe une adresse de page', () => {
    expect(decouperAdresse('babel-w2-s3-v17:204')).toEqual({
      hexagone: 'babel',
      mur: 2,
      etagere: 3,
      volume: 17,
      page: 204,
    });
  });

  it("ne corrige rien : une adresse d'une autre forme donne null", () => {
    expect(decouperAdresse('0-w1-s1-v1')).toBeNull(); // un livre, sans numéro de page
    expect(decouperAdresse(' 0-w1-s1-v1:1')).toBeNull(); // espace en tête : pas de trim()
    expect(decouperAdresse('ABC-w1-s1-v1:1')).toBeNull(); // majuscules
  });
});

describe('enLignes', () => {
  it('coupe une page de 3 200 caractères en 40 lignes de 80', () => {
    const lignes = enLignes('a'.repeat(3200));

    expect(lignes).toHaveLength(40);
    expect(lignes.every((ligne) => ligne.length === 80)).toBe(true);
  });

  it('garde les espaces tels quels, y compris en bord de ligne', () => {
    expect(enLignes('ab  cd', 3)).toEqual(['ab ', ' cd']);
  });
});
