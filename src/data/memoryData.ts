/**
 * Données Memory - Paires molécule ↔ nom
 * Acides aminés, éléments, glucides, etc.
 */
export interface MemoryPair {
  id: string;
  itemA: string;
  itemB: string;
  categorie: 'aminoAcides' | 'periodic' | 'glucides' | 'acidesGras' | 'vitamines';
}

function buildMemoryPairs(): MemoryPair[] {
  const pairs: MemoryPair[] = [];
  let id = 0;

  // Acides aminés : nom ↔ code 3 lettres
  const aminoAcids = [
    ['Alanine', 'Ala'], ['Arginine', 'Arg'], ['Asparagine', 'Asn'], ['Cystéine', 'Cys'],
    ['Glutamine', 'Gln'], ['Glycine', 'Gly'], ['Histidine', 'His'], ['Leucine', 'Leu'],
    ['Lysine', 'Lys'], ['Méthionine', 'Met'], ['Phénylalanine', 'Phe'], ['Proline', 'Pro'],
    ['Sérine', 'Ser'], ['Thréonine', 'Thr'], ['Tryptophane', 'Trp'], ['Tyrosine', 'Tyr'],
    ['Valine', 'Val'],
  ];
  aminoAcids.forEach(([a, b]) => {
    pairs.push({ id: `aa-${id++}`, itemA: a, itemB: b, categorie: 'aminoAcids' });
  });

  // Tableau périodique : symbole ↔ nom
  const elements = [
    ['H', 'Hydrogène'], ['C', 'Carbone'], ['N', 'Azote'], ['O', 'Oxygène'],
    ['Na', 'Sodium'], ['Mg', 'Magnésium'], ['P', 'Phosphore'], ['S', 'Soufre'],
    ['Cl', 'Chlore'], ['K', 'Potassium'], ['Ca', 'Calcium'], ['Fe', 'Fer'],
    ['Cu', 'Cuivre'], ['Zn', 'Zinc'], ['I', 'Iode'],
  ];
  elements.forEach(([a, b]) => {
    pairs.push({ id: `el-${id++}`, itemA: a, itemB: b, categorie: 'periodic' });
  });

  // Glucides : nom ↔ type ou formule
  const glucides = [
    ['Glucose', 'Monosaccharide'], ['Fructose', 'Monosaccharide'], ['Galactose', 'Monosaccharide'],
    ['Saccharose', 'Disaccharide'], ['Lactose', 'Disaccharide'], ['Maltose', 'Disaccharide'],
    ['Amidon', 'Polysaccharide'], ['Cellulose', 'Polysaccharide'], ['Glycogène', 'Polysaccharide'],
  ];
  glucides.forEach(([a, b]) => {
    pairs.push({ id: `gl-${id++}`, itemA: a, itemB: b, categorie: 'glucides' });
  });

  // Acides gras : nom ↔ formule
  const acidesGras = [
    ['Acide butyrique', 'C4:0'], ['Acide caproïque', 'C6:0'], ['Acide palmitique', 'C16:0'],
    ['Acide stéarique', 'C18:0'], ['Acide oléique', 'C18:1'], ['Acide linoléique', 'C18:2'],
    ['Acide alpha-linolénique', 'C18:3 ω-3'], ['EPA', 'C20:5 ω-3'], ['DHA', 'C22:6 ω-3'],
  ];
  acidesGras.forEach(([a, b]) => {
    pairs.push({ id: `ag-${id++}`, itemA: a, itemB: b, categorie: 'acidesGras' });
  });

  // Vitamines : nom ↔ rôle
  const vitamines = [
    ['Vitamine A', 'Vision, peau'], ['Vitamine B12', 'Synthèse ADN'], ['Vitamine C', 'Antioxydant'],
    ['Vitamine D', 'Calcium, os'], ['Vitamine K', 'Coagulation'],
  ];
  vitamines.forEach(([a, b]) => {
    pairs.push({ id: `vit-${id++}`, itemA: a, itemB: b, categorie: 'vitamines' });
  });

  return pairs;
}

export const MEMORY_PAIRS = buildMemoryPairs();

export type MemoryCategory = MemoryPair['categorie'];

export const MEMORY_CATEGORIES: { id: MemoryCategory; label: string; icon: string }[] = [
  { id: 'aminoAcids', label: 'Acides aminés', icon: '🧬' },
  { id: 'periodic', label: 'Tableau périodique', icon: '⚛️' },
  { id: 'glucides', label: 'Glucides', icon: '🍞' },
  { id: 'acidesGras', label: 'Acides gras', icon: '🫒' },
  { id: 'vitamines', label: 'Vitamines', icon: '💊' },
];
