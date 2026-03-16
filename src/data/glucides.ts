/**
 * Glucides - monosaccharides, disaccharides, polysaccharides
 */
export interface Glucide {
  name: string;
  type: 'monosaccharide' | 'disaccharide' | 'polysaccharide';
  formula?: string;
}

export const GLUCIDES: Glucide[] = [
  // Monosaccharides
  { name: 'Glucose', type: 'monosaccharide', formula: 'C6H12O6' },
  { name: 'Fructose', type: 'monosaccharide', formula: 'C6H12O6' },
  { name: 'Galactose', type: 'monosaccharide', formula: 'C6H12O6' },
  { name: 'Ribose', type: 'monosaccharide', formula: 'C5H10O5' },
  { name: 'Désoxyribose', type: 'monosaccharide', formula: 'C5H10O4' },
  { name: 'Mannose', type: 'monosaccharide', formula: 'C6H12O6' },
  // Disaccharides
  { name: 'Saccharose', type: 'disaccharide', formula: 'Glc + Fru' },
  { name: 'Lactose', type: 'disaccharide', formula: 'Glc + Gal' },
  { name: 'Maltose', type: 'disaccharide', formula: 'Glc + Glc' },
  { name: 'Tréhalose', type: 'disaccharide', formula: 'Glc + Glc' },
  // Polysaccharides
  { name: 'Amidon', type: 'polysaccharide' },
  { name: 'Glycogène', type: 'polysaccharide' },
  { name: 'Cellulose', type: 'polysaccharide' },
  { name: 'Chitine', type: 'polysaccharide' },
  { name: 'Inuline', type: 'polysaccharide' },
];
