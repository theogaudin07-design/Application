/**
 * Définitions des decks de flashcards par défaut
 * Chaque deck a un niveau minimum (college, lycee, medecine)
 */
import type { ContentLevel } from './contentLevels';

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  /** Exemple concret / cas clinique pour la concrétisation (ancrage mémoriel) */
  example?: string;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  description: string;
  cards: Flashcard[];
  /** Niveau minimum pour afficher ce deck */
  level?: ContentLevel;
  /** Dossier parent (pour decks personnalisés) */
  folderId?: string | null;
}

/** Deck Tableau Périodique - éléments essentiels */
export const PERIODIC_TABLE_DECK: FlashcardDeck = {
  id: 'periodic-1',
  title: 'Tableau Périodique',
  description: 'Symboles et noms des éléments courants',
  level: 'college',
  cards: [
    { id: 'pt-1', front: 'H', back: 'Hydrogène' },
    { id: 'pt-2', front: 'C', back: 'Carbone' },
    { id: 'pt-3', front: 'N', back: 'Azote' },
    { id: 'pt-4', front: 'O', back: 'Oxygène' },
    { id: 'pt-5', front: 'Na', back: 'Sodium' },
    { id: 'pt-6', front: 'Cl', back: 'Chlore' },
    { id: 'pt-7', front: 'K', back: 'Potassium' },
    { id: 'pt-8', front: 'Ca', back: 'Calcium' },
    { id: 'pt-9', front: 'Fe', back: 'Fer' },
    { id: 'pt-10', front: 'Zn', back: 'Zinc' },
  ],
};

/** Deck Biochimie - acides aminés essentiels */
export const AMINO_ACIDS_DECK: FlashcardDeck = {
  id: 'amino-1',
  title: 'Acides Aminés',
  description: 'Les 9 acides aminés essentiels',
  level: 'college',
  cards: [
    { id: 'aa-1', front: 'Leucine', back: 'Leu (L) - Acide aminé essentiel, branché' },
    { id: 'aa-2', front: 'Isoleucine', back: 'Ile (I) - Acide aminé essentiel, branché' },
    { id: 'aa-3', front: 'Valine', back: 'Val (V) - Acide aminé essentiel, branché' },
    { id: 'aa-4', front: 'Lysine', back: 'Lys (K) - Acide aminé essentiel, basique' },
    { id: 'aa-5', front: 'Méthionine', back: 'Met (M) - Acide aminé essentiel, soufré' },
    { id: 'aa-6', front: 'Phénylalanine', back: 'Phe (F) - Acide aminé essentiel, aromatique' },
    { id: 'aa-7', front: 'Thréonine', back: 'Thr (T) - Acide aminé essentiel, hydroxylé' },
    { id: 'aa-8', front: 'Tryptophane', back: 'Trp (W) - Acide aminé essentiel, aromatique' },
    { id: 'aa-9', front: 'Histidine', back: 'His (H) - Acide aminé essentiel, basique' },
  ],
};

/** Deck Anatomie - organes et systèmes (premium) */
export const ANATOMY_DECK: FlashcardDeck = {
  id: 'anatomy-1',
  title: 'Anatomie - Organes',
  description: 'Localisation et fonctions des organes principaux',
  level: 'lycee',
  cards: [
    { id: 'an-1', front: 'Cœur', back: 'Médiastin. 4 cavités. Pompe sanguine. Valves : mitrale, tricuspide, aortique, pulmonaire.', example: 'Patient avec douleur thoracique → penser infarctus (artère coronaire obstruée).' },
    { id: 'an-2', front: 'Foie', back: 'Hypocondre droit. Métabolisme, bile, détoxification. Plus gros organe glandulaire (~1,5 kg).', example: 'Ictère = accumulation de bilirubine (foie ou voies biliaires).' },
    { id: 'an-3', front: 'Reins', back: 'Rétro-péritonéaux. Filtration, EPO, équilibre hydro-électrolytique. Unité : néphron.', example: 'Insuffisance rénale → rétention K+, œdèmes, anémie (EPO).' },
    { id: 'an-4', front: 'Poumons', back: 'Thorax. Droit : 3 lobes. Gauche : 2 lobes. Échanges O₂/CO₂ au niveau des alvéoles.', example: 'Pneumonie = consolidation alvéolaire visible à la radio.' },
    { id: 'an-5', front: 'Pancréas', back: 'Rétro-péritonéal. Exocrine : enzymes digestives. Endocrine : insuline, glucagon.', example: 'Diabète type 1 = destruction des cellules β → pas d\'insuline.' },
    { id: 'an-6', front: 'Rate', back: 'Hypocondre gauche. Filtre sanguin, stockage globules rouges, immunité.' },
    { id: 'an-7', front: 'Intestin grêle', back: 'Duodénum, jéjunum, iléon. Absorption des nutriments. ~6 m de long.' },
    { id: 'an-8', front: 'Côlon', back: 'Gros intestin. Absorption eau, formation selles. Cæcum, côlon ascendant/transverse/descendant, sigmoïde.' },
  ],
};

/** Liste de tous les decks disponibles */
export const DEFAULT_DECKS: FlashcardDeck[] = [
  PERIODIC_TABLE_DECK,
  AMINO_ACIDS_DECK,
  ANATOMY_DECK,
];
