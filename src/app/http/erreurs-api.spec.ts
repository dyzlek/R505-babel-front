import { HttpErrorResponse } from '@angular/common/http';
import { estReponseErreur, messagesErreur } from './erreurs-api';
import type { ReponseErreur } from './schemas';

describe('estReponseErreur', () => {
  it('reconnaît une erreur au format du contrat', () => {
    // L'exemple du contrat : une adresse bien écrite, mais le mur 9 n'existe pas
    const reponse: ReponseErreur = {
      erreurs: [
        {
          code: 'ERR_OUT_OF_BOUNDS',
          champ: 'mur',
          message: 'Le mur doit être compris entre 1 et 4.',
        },
      ],
    };

    expect(estReponseErreur(reponse)).toBe(true);
  });

  it('accepte une erreur qui ne porte sur aucun champ', () => {
    const reponse = {
      erreurs: [{ code: 'ERR_UNAUTHENTICATED', champ: null, message: 'Connectez-vous.' }],
    };

    expect(estReponseErreur(reponse)).toBe(true);
  });

  it("refuse la forme par défaut de Laravel, qui n'est pas celle du contrat", () => {
    const laravel = { message: 'The given data was invalid.', errors: { texte: ['Requis.'] } };

    expect(estReponseErreur(laravel)).toBe(false);
  });

  it('refuse ce qui ne ressemble pas à une erreur', () => {
    expect(estReponseErreur(null)).toBe(false);
    expect(estReponseErreur('ERR_OUT_OF_BOUNDS')).toBe(false);
    expect(estReponseErreur({ erreurs: [{ code: 'ERR_OUT_OF_BOUNDS' }] })).toBe(false);
    expect(estReponseErreur({ erreurs: [{ code: 404, champ: null, message: '' }] })).toBe(false);
  });
});

describe('messagesErreur', () => {
  it('reprend les messages écrits par le serveur', () => {
    const erreur = new HttpErrorResponse({
      status: 404,
      error: {
        erreurs: [{ code: 'ERR_OUT_OF_BOUNDS', champ: 'mur', message: 'Le mur va de 1 à 4.' }],
      },
    });

    expect(messagesErreur(erreur)).toEqual(['Le mur va de 1 à 4.']);
  });

  it('explique un serveur injoignable (statut 0)', () => {
    expect(messagesErreur(new HttpErrorResponse({ status: 0 }))[0]).toContain('ne répond pas');
  });

  it("donne au moins le code quand la réponse n'a pas la forme du contrat", () => {
    expect(messagesErreur(new HttpErrorResponse({ status: 500, error: 'boum' }))).toEqual([
      'Une erreur est survenue (code 500).',
    ]);
  });
});
