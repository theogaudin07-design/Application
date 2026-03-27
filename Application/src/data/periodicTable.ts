/**
 * Données du tableau périodique des éléments
 * Utilisé pour le jeu d'apprentissage
 */

export interface PeriodicElement {
  symbol: string;
  name: string;
  atomicNumber: number;
  category: string;
}

/** Liste des éléments pour le jeu (sélection représentative) */
export const PERIODIC_ELEMENTS: PeriodicElement[] = [
  { symbol: 'H', name: 'Hydrogène', atomicNumber: 1, category: 'Non-métal' },
  { symbol: 'He', name: 'Hélium', atomicNumber: 2, category: 'Gaz noble' },
  { symbol: 'Li', name: 'Lithium', atomicNumber: 3, category: 'Métal alcalin' },
  { symbol: 'C', name: 'Carbone', atomicNumber: 6, category: 'Non-métal' },
  { symbol: 'N', name: 'Azote', atomicNumber: 7, category: 'Non-métal' },
  { symbol: 'O', name: 'Oxygène', atomicNumber: 8, category: 'Non-métal' },
  { symbol: 'F', name: 'Fluor', atomicNumber: 9, category: 'Halogène' },
  { symbol: 'Na', name: 'Sodium', atomicNumber: 11, category: 'Métal alcalin' },
  { symbol: 'Mg', name: 'Magnésium', atomicNumber: 12, category: 'Métal alcalino-terreux' },
  { symbol: 'P', name: 'Phosphore', atomicNumber: 15, category: 'Non-métal' },
  { symbol: 'S', name: 'Soufre', atomicNumber: 16, category: 'Non-métal' },
  { symbol: 'Cl', name: 'Chlore', atomicNumber: 17, category: 'Halogène' },
  { symbol: 'K', name: 'Potassium', atomicNumber: 19, category: 'Métal alcalin' },
  { symbol: 'Ca', name: 'Calcium', atomicNumber: 20, category: 'Métal alcalino-terreux' },
  { symbol: 'Fe', name: 'Fer', atomicNumber: 26, category: 'Métal de transition' },
  { symbol: 'Cu', name: 'Cuivre', atomicNumber: 29, category: 'Métal de transition' },
  { symbol: 'Zn', name: 'Zinc', atomicNumber: 30, category: 'Métal de transition' },
  { symbol: 'I', name: 'Iode', atomicNumber: 53, category: 'Halogène' },
  { symbol: 'Au', name: 'Or', atomicNumber: 79, category: 'Métal de transition' },
  { symbol: 'Hg', name: 'Mercure', atomicNumber: 80, category: 'Métal de transition' },
];
