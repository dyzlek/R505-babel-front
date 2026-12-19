import { decouperPage, localiser } from './localiser';

// Une page de 3 200 caractères : des espaces, avec une phrase posée à deux endroits
function page(...poses: [number, string][]): string {
  const caracteres = ' '.repeat(3200).split('');

  for (const [position, texte] of poses) {
    caracteres.splice(position, texte.length, ...texte.split(''));
  }

  return caracteres.join('');
}

describe('localiser (F4)', () => {
  it("trouve toutes les occurrences, dans l'ordre", () => {
    const p = page([10, 'babel'], [3195, 'babel']);

    expect(localiser('babel', p)).toEqual([10, 3195]);
  });

  it('compte les occurrences qui se chevauchent', () => {
    expect(localiser('aa', 'aaa')).toEqual([0, 1]);
  });

  it("renvoie une liste vide si le texte n'y est pas, ou s'il est vide", () => {
    expect(localiser('borges', page([0, 'babel']))).toEqual([]);
    expect(localiser('', 'abc')).toEqual([]);
  });

  it('trouve une page entière en position 0', () => {
    const p = 'a'.repeat(3200);

    expect(localiser(p, p)).toEqual([0]);
  });

  it("respecte les espaces : un texte normalisé n'a qu'une espace entre deux mots", () => {
    expect(localiser('la bibliotheque', 'la  bibliotheque, la bibliotheque')).toEqual([18]);
  });
});

describe('decouperPage', () => {
  it('recollée, redonne exactement la page', () => {
    const p = page([0, 'babel'], [40, 'babel'], [3195, 'babel']);
    const morceaux = decouperPage(p, 'babel');

    expect(morceaux.map((m) => m.texte).join('')).toBe(p);
    expect(morceaux.filter((m) => m.surligne).map((m) => m.texte)).toEqual([
      'babel',
      'babel',
      'babel',
    ]);
    expect(morceaux[0].surligne).toBe(true);
  });

  it('fusionne les occurrences qui se chevauchent en un seul morceau', () => {
    expect(decouperPage('xaaay', 'aa')).toEqual([
      { texte: 'x', surligne: false },
      { texte: 'aaa', surligne: true },
      { texte: 'y', surligne: false },
    ]);
  });

  it('sans occurrence, un seul morceau non surligné', () => {
    expect(decouperPage('abc', 'z')).toEqual([{ texte: 'abc', surligne: false }]);
  });
});
