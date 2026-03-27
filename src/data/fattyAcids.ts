/**
 * Acides gras - courants en biochimie médicale
 * Saturés, mono-insaturés, poly-insaturés
 */
export interface FattyAcid {
  name: string;
  formula: string;
  type: 'saturé' | 'mono-insaturé' | 'poly-insaturé';
  carbonCount: number;
}

export const FATTY_ACIDS: FattyAcid[] = [
  // Saturés
  { name: 'Acide butyrique', formula: 'C4:0', type: 'saturé', carbonCount: 4 },
  { name: 'Acide caproïque', formula: 'C6:0', type: 'saturé', carbonCount: 6 },
  { name: 'Acide caprylique', formula: 'C8:0', type: 'saturé', carbonCount: 8 },
  { name: 'Acide caprique', formula: 'C10:0', type: 'saturé', carbonCount: 10 },
  { name: 'Acide laurique', formula: 'C12:0', type: 'saturé', carbonCount: 12 },
  { name: 'Acide myristique', formula: 'C14:0', type: 'saturé', carbonCount: 14 },
  { name: 'Acide palmitique', formula: 'C16:0', type: 'saturé', carbonCount: 16 },
  { name: 'Acide stéarique', formula: 'C18:0', type: 'saturé', carbonCount: 18 },
  // Mono-insaturés
  { name: 'Acide palmitoléique', formula: 'C16:1', type: 'mono-insaturé', carbonCount: 16 },
  { name: 'Acide oléique', formula: 'C18:1', type: 'mono-insaturé', carbonCount: 18 },
  // Poly-insaturés (oméga)
  { name: 'Acide linoléique', formula: 'C18:2 ω-6', type: 'poly-insaturé', carbonCount: 18 },
  { name: 'Acide α-linolénique', formula: 'C18:3 ω-3', type: 'poly-insaturé', carbonCount: 18 },
  { name: 'Acide arachidonique', formula: 'C20:4 ω-6', type: 'poly-insaturé', carbonCount: 20 },
  { name: 'EPA', formula: 'C20:5 ω-3', type: 'poly-insaturé', carbonCount: 20 },
  { name: 'DHA', formula: 'C22:6 ω-3', type: 'poly-insaturé', carbonCount: 22 },
];
