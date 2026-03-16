/**
 * Données Ordre - Séquences à remettre dans l'ordre
 * Division cellulaire, réactions, processus biologiques
 */
export interface OrdreSequence {
  id: string;
  titre: string;
  etapes: string[];
  categorie: 'mitose' | 'meiose' | 'glycolyse' | 'replication' | 'transcription' | 'autres';
}

export const ORDRE_SEQUENCES: OrdreSequence[] = [
  {
    id: 'mitose',
    titre: 'Phases de la mitose',
    categorie: 'mitose',
    etapes: ['Prophase', 'Métaphase', 'Anaphase', 'Télophase', 'Cytokinèse'],
  },
  {
    id: 'meiose-1',
    titre: 'Phases de la méiose I',
    categorie: 'meiose',
    etapes: ['Prophase I', 'Métaphase I', 'Anaphase I', 'Télophase I'],
  },
  {
    id: 'glycolyse',
    titre: 'Étapes clés de la glycolyse',
    categorie: 'glycolyse',
    etapes: ['Glucose → Glucose-6-P', 'Fructose-6-P → Fructose-1,6-diP', 'GAP → Pyruvate', 'Production de 2 ATP net'],
  },
  {
    id: 'replication',
    titre: 'Réplication de l\'ADN',
    categorie: 'replication',
    etapes: ['Ouverture de la double hélice', 'Séparation des brins', 'Synthèse des brins complémentaires', 'Reformation des doubles hélices'],
  },
  {
    id: 'transcription',
    titre: 'Transcription (ADN → ARN)',
    categorie: 'transcription',
    etapes: ['Fixation de l\'ARN polymérase sur le promoteur', 'Ouverture de la double hélice', 'Synthèse de l\'ARNm', 'Terminaison et libération'],
  },
  {
    id: 'cycle-cell',
    titre: 'Cycle cellulaire',
    categorie: 'autres',
    etapes: ['G1 (croissance)', 'S (réplication ADN)', 'G2 (préparation)', 'Mitose'],
  },
  {
    id: 'inflammation',
    titre: 'Réaction inflammatoire',
    categorie: 'autres',
    etapes: ['Vasodilatation', 'Extravasation des leucocytes', 'Phagocytose', 'Résolution'],
  },
  {
    id: 'coagulation',
    titre: 'Cascade de coagulation',
    categorie: 'autres',
    etapes: ['Lésion vasculaire', 'Activation des plaquettes', 'Formation du clou plaquettaire', 'Formation de fibrine'],
  },
];
