import type { components } from './contrat';

// Les schémas du contrat d'API v1.1.0 sous des noms courts.
// contrat.ts est généré (npm run contrat) : ne jamais le modifier à la main,
// mais régénérer quand docs/contrat/openapi.yaml change.
export type Schemas = components['schemas'];

// N'importe quel schéma par son nom : Schema<'MarquePage'>, Schema<'LienCourt'>...
export type Schema<Nom extends keyof Schemas> = Schemas[Nom];

// Les plus utilisés, nommés une fois pour toutes
export type Infos = Schemas['Infos'];
export type PageLue = Schemas['PageLue'];
export type Mode = Schemas['Mode'];
export type DemandeRecherche = Schemas['DemandeRecherche'];
export type ResultatRecherche = Schemas['ResultatRecherche'];
export type Session = Schemas['Session'];
export type Utilisateur = Schemas['Utilisateur'];
export type CodeErreur = Schemas['CodeErreur'];
export type Erreur = Schemas['Erreur'];
export type ReponseErreur = Schemas['ReponseErreur'];
