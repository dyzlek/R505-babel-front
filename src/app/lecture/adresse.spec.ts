import { decouperAdresse } from './adresse';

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
