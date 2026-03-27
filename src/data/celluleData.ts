/**
 * Données Cellule - Organites et leurs fonctions
 * Pour lycéens visant médecine / PASS / LAS
 */
export interface Organite {
  id: string;
  nom: string;
  fonction: string;
  detail?: string;
}

export const ORGANITES: Organite[] = [
  { id: 'noyau', nom: 'Noyau', fonction: 'Contient l\'ADN et contrôle les activités cellulaires' },
  { id: 'mito', nom: 'Mitochondrie', fonction: 'Respiration cellulaire, production d\'ATP' },
  { id: 're', nom: 'Réticulum endoplasmique', fonction: 'Synthèse des protéines (RER) et des lipides (REL)' },
  { id: 'golgi', nom: 'Appareil de Golgi', fonction: 'Modification, tri et export des protéines' },
  { id: 'ribo', nom: 'Ribosome', fonction: 'Synthèse des protéines à partir de l\'ARNm' },
  { id: 'lyso', nom: 'Lysosome', fonction: 'Digestion des déchets et des corps étrangers' },
  { id: 'perox', nom: 'Peroxysome', fonction: 'Dégradation des acides gras, détoxification' },
  { id: 'chloro', nom: 'Chloroplaste', fonction: 'Photosynthèse (cellules végétales)' },
  { id: 'vacuole', nom: 'Vacuole', fonction: 'Stockage, maintien de la turgescence' },
  { id: 'membrane', nom: 'Membrane plasmique', fonction: 'Barrière sélective, échanges avec l\'extérieur' },
  { id: 'cyto', nom: 'Cytoplasme', fonction: 'Milieu intracellulaire, support des réactions' },
  { id: 'centriole', nom: 'Centriole', fonction: 'Organisation du fuseau mitotique lors de la division' },
  { id: 'cil', nom: 'Cil / Flagelle', fonction: 'Mobilité cellulaire ou mouvement du milieu' },
];
