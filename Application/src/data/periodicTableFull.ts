/**
 * Tableau périodique complet - 118 éléments avec positions grille (xpos, ypos)
 * Noms en français, layout standard IUPAC
 */
export interface PeriodicElementFull {
  number: number;
  symbol: string;
  name: string;
  xpos: number;
  ypos: number;
}

// Noms français des éléments (mapping partiel, le reste = anglais)
const FR_NAMES: Record<number, string> = {
  1: 'Hydrogène', 2: 'Hélium', 3: 'Lithium', 4: 'Béryllium', 5: 'Bore', 6: 'Carbone',
  7: 'Azote', 8: 'Oxygène', 9: 'Fluor', 10: 'Néon', 11: 'Sodium', 12: 'Magnésium',
  13: 'Aluminium', 14: 'Silicium', 15: 'Phosphore', 16: 'Soufre', 17: 'Chlore', 18: 'Argon',
  19: 'Potassium', 20: 'Calcium', 21: 'Scandium', 22: 'Titane', 23: 'Vanadium', 24: 'Chrome',
  25: 'Manganèse', 26: 'Fer', 27: 'Cobalt', 28: 'Nickel', 29: 'Cuivre', 30: 'Zinc',
  31: 'Gallium', 32: 'Germanium', 33: 'Arsenic', 34: 'Sélénium', 35: 'Brome', 36: 'Krypton',
  37: 'Rubidium', 38: 'Strontium', 39: 'Yttrium', 40: 'Zirconium', 41: 'Niobium', 42: 'Molybdène',
  43: 'Technétium', 44: 'Ruthénium', 45: 'Rhodium', 46: 'Palladium', 47: 'Argent', 48: 'Cadmium',
  49: 'Indium', 50: 'Étain', 51: 'Antimoine', 52: 'Tellure', 53: 'Iode', 54: 'Xénon',
  55: 'Césium', 56: 'Baryum', 57: 'Lanthane', 58: 'Cérium', 59: 'Praséodyme', 60: 'Néodyme',
  61: 'Prométhium', 62: 'Samarium', 63: 'Europium', 64: 'Gadolinium', 65: 'Terbium', 66: 'Dysprosium',
  67: 'Holmium', 68: 'Erbium', 69: 'Thulium', 70: 'Ytterbium', 71: 'Lutécium',
  72: 'Hafnium', 73: 'Tantale', 74: 'Tungstène', 75: 'Rhénium', 76: 'Osmium', 77: 'Iridium',
  78: 'Platine', 79: 'Or', 80: 'Mercure', 81: 'Thallium', 82: 'Plomb', 83: 'Bismuth',
  84: 'Polonium', 85: 'Astate', 86: 'Radon',
  87: 'Francium', 88: 'Radium', 89: 'Actinium', 90: 'Thorium', 91: 'Protactinium', 92: 'Uranium',
  93: 'Neptunium', 94: 'Plutonium', 95: 'Américium', 96: 'Curium', 97: 'Berkélium', 98: 'Californium',
  99: 'Einsteinium', 100: 'Fermium', 101: 'Mendélévium', 102: 'Nobélium', 103: 'Lawrencium',
  104: 'Rutherfordium', 105: 'Dubnium', 106: 'Seaborgium', 107: 'Bohrium', 108: 'Hassium',
  109: 'Meitnerium', 110: 'Darmstadtium', 111: 'Roentgenium', 112: 'Copernicium',
  113: 'Nihonium', 114: 'Flérovium', 115: 'Moscovium', 116: 'Livermorium', 117: 'Tennesse', 118: 'Oganesson',
};

// Layout standard : xpos 1-18, ypos 1-10 (lignes 8-9 = lanthanides/actinides)
const ELEMENTS_RAW: Omit<PeriodicElementFull, 'name'>[] = [
  { number: 1, symbol: 'H', xpos: 1, ypos: 1 }, { number: 2, symbol: 'He', xpos: 18, ypos: 1 },
  { number: 3, symbol: 'Li', xpos: 1, ypos: 2 }, { number: 4, symbol: 'Be', xpos: 2, ypos: 2 },
  { number: 5, symbol: 'B', xpos: 13, ypos: 2 }, { number: 6, symbol: 'C', xpos: 14, ypos: 2 },
  { number: 7, symbol: 'N', xpos: 15, ypos: 2 }, { number: 8, symbol: 'O', xpos: 16, ypos: 2 },
  { number: 9, symbol: 'F', xpos: 17, ypos: 2 }, { number: 10, symbol: 'Ne', xpos: 18, ypos: 2 },
  { number: 11, symbol: 'Na', xpos: 1, ypos: 3 }, { number: 12, symbol: 'Mg', xpos: 2, ypos: 3 },
  { number: 13, symbol: 'Al', xpos: 13, ypos: 3 }, { number: 14, symbol: 'Si', xpos: 14, ypos: 3 },
  { number: 15, symbol: 'P', xpos: 15, ypos: 3 }, { number: 16, symbol: 'S', xpos: 16, ypos: 3 },
  { number: 17, symbol: 'Cl', xpos: 17, ypos: 3 }, { number: 18, symbol: 'Ar', xpos: 18, ypos: 3 },
  { number: 19, symbol: 'K', xpos: 1, ypos: 4 }, { number: 20, symbol: 'Ca', xpos: 2, ypos: 4 },
  { number: 21, symbol: 'Sc', xpos: 3, ypos: 4 }, { number: 22, symbol: 'Ti', xpos: 4, ypos: 4 },
  { number: 23, symbol: 'V', xpos: 5, ypos: 4 }, { number: 24, symbol: 'Cr', xpos: 6, ypos: 4 },
  { number: 25, symbol: 'Mn', xpos: 7, ypos: 4 }, { number: 26, symbol: 'Fe', xpos: 8, ypos: 4 },
  { number: 27, symbol: 'Co', xpos: 9, ypos: 4 }, { number: 28, symbol: 'Ni', xpos: 10, ypos: 4 },
  { number: 29, symbol: 'Cu', xpos: 11, ypos: 4 }, { number: 30, symbol: 'Zn', xpos: 12, ypos: 4 },
  { number: 31, symbol: 'Ga', xpos: 13, ypos: 4 }, { number: 32, symbol: 'Ge', xpos: 14, ypos: 4 },
  { number: 33, symbol: 'As', xpos: 15, ypos: 4 }, { number: 34, symbol: 'Se', xpos: 16, ypos: 4 },
  { number: 35, symbol: 'Br', xpos: 17, ypos: 4 }, { number: 36, symbol: 'Kr', xpos: 18, ypos: 4 },
  { number: 37, symbol: 'Rb', xpos: 1, ypos: 5 }, { number: 38, symbol: 'Sr', xpos: 2, ypos: 5 },
  { number: 39, symbol: 'Y', xpos: 3, ypos: 5 }, { number: 40, symbol: 'Zr', xpos: 4, ypos: 5 },
  { number: 41, symbol: 'Nb', xpos: 5, ypos: 5 }, { number: 42, symbol: 'Mo', xpos: 6, ypos: 5 },
  { number: 43, symbol: 'Tc', xpos: 7, ypos: 5 }, { number: 44, symbol: 'Ru', xpos: 8, ypos: 5 },
  { number: 45, symbol: 'Rh', xpos: 9, ypos: 5 }, { number: 46, symbol: 'Pd', xpos: 10, ypos: 5 },
  { number: 47, symbol: 'Ag', xpos: 11, ypos: 5 }, { number: 48, symbol: 'Cd', xpos: 12, ypos: 5 },
  { number: 49, symbol: 'In', xpos: 13, ypos: 5 }, { number: 50, symbol: 'Sn', xpos: 14, ypos: 5 },
  { number: 51, symbol: 'Sb', xpos: 15, ypos: 5 }, { number: 52, symbol: 'Te', xpos: 16, ypos: 5 },
  { number: 53, symbol: 'I', xpos: 17, ypos: 5 }, { number: 54, symbol: 'Xe', xpos: 18, ypos: 5 },
  { number: 55, symbol: 'Cs', xpos: 1, ypos: 6 }, { number: 56, symbol: 'Ba', xpos: 2, ypos: 6 },
  { number: 57, symbol: 'La', xpos: 3, ypos: 6 }, { number: 72, symbol: 'Hf', xpos: 4, ypos: 6 },
  { number: 73, symbol: 'Ta', xpos: 5, ypos: 6 }, { number: 74, symbol: 'W', xpos: 6, ypos: 6 },
  { number: 75, symbol: 'Re', xpos: 7, ypos: 6 }, { number: 76, symbol: 'Os', xpos: 8, ypos: 6 },
  { number: 77, symbol: 'Ir', xpos: 9, ypos: 6 }, { number: 78, symbol: 'Pt', xpos: 10, ypos: 6 },
  { number: 79, symbol: 'Au', xpos: 11, ypos: 6 }, { number: 80, symbol: 'Hg', xpos: 12, ypos: 6 },
  { number: 81, symbol: 'Tl', xpos: 13, ypos: 6 }, { number: 82, symbol: 'Pb', xpos: 14, ypos: 6 },
  { number: 83, symbol: 'Bi', xpos: 15, ypos: 6 }, { number: 84, symbol: 'Po', xpos: 16, ypos: 6 },
  { number: 85, symbol: 'At', xpos: 17, ypos: 6 }, { number: 86, symbol: 'Rn', xpos: 18, ypos: 6 },
  { number: 87, symbol: 'Fr', xpos: 1, ypos: 7 }, { number: 88, symbol: 'Ra', xpos: 2, ypos: 7 },
  { number: 89, symbol: 'Ac', xpos: 3, ypos: 7 }, { number: 104, symbol: 'Rf', xpos: 4, ypos: 7 },
  { number: 105, symbol: 'Db', xpos: 5, ypos: 7 }, { number: 106, symbol: 'Sg', xpos: 6, ypos: 7 },
  { number: 107, symbol: 'Bh', xpos: 7, ypos: 7 }, { number: 108, symbol: 'Hs', xpos: 8, ypos: 7 },
  { number: 109, symbol: 'Mt', xpos: 9, ypos: 7 }, { number: 110, symbol: 'Ds', xpos: 10, ypos: 7 },
  { number: 111, symbol: 'Rg', xpos: 11, ypos: 7 }, { number: 112, symbol: 'Cn', xpos: 12, ypos: 7 },
  { number: 113, symbol: 'Nh', xpos: 13, ypos: 7 }, { number: 114, symbol: 'Fl', xpos: 14, ypos: 7 },
  { number: 115, symbol: 'Mc', xpos: 15, ypos: 7 }, { number: 116, symbol: 'Lv', xpos: 16, ypos: 7 },
  { number: 117, symbol: 'Ts', xpos: 17, ypos: 7 }, { number: 118, symbol: 'Og', xpos: 18, ypos: 7 },
  // Lanthanides (ypos 8)
  { number: 58, symbol: 'Ce', xpos: 4, ypos: 8 }, { number: 59, symbol: 'Pr', xpos: 5, ypos: 8 },
  { number: 60, symbol: 'Nd', xpos: 6, ypos: 8 }, { number: 61, symbol: 'Pm', xpos: 7, ypos: 8 },
  { number: 62, symbol: 'Sm', xpos: 8, ypos: 8 }, { number: 63, symbol: 'Eu', xpos: 9, ypos: 8 },
  { number: 64, symbol: 'Gd', xpos: 10, ypos: 8 }, { number: 65, symbol: 'Tb', xpos: 11, ypos: 8 },
  { number: 66, symbol: 'Dy', xpos: 12, ypos: 8 }, { number: 67, symbol: 'Ho', xpos: 13, ypos: 8 },
  { number: 68, symbol: 'Er', xpos: 14, ypos: 8 }, { number: 69, symbol: 'Tm', xpos: 15, ypos: 8 },
  { number: 70, symbol: 'Yb', xpos: 16, ypos: 8 }, { number: 71, symbol: 'Lu', xpos: 17, ypos: 8 },
  // Actinides (ypos 9)
  { number: 90, symbol: 'Th', xpos: 4, ypos: 9 }, { number: 91, symbol: 'Pa', xpos: 5, ypos: 9 },
  { number: 92, symbol: 'U', xpos: 6, ypos: 9 }, { number: 93, symbol: 'Np', xpos: 7, ypos: 9 },
  { number: 94, symbol: 'Pu', xpos: 8, ypos: 9 }, { number: 95, symbol: 'Am', xpos: 9, ypos: 9 },
  { number: 96, symbol: 'Cm', xpos: 10, ypos: 9 }, { number: 97, symbol: 'Bk', xpos: 11, ypos: 9 },
  { number: 98, symbol: 'Cf', xpos: 12, ypos: 9 }, { number: 99, symbol: 'Es', xpos: 13, ypos: 9 },
  { number: 100, symbol: 'Fm', xpos: 14, ypos: 9 }, { number: 101, symbol: 'Md', xpos: 15, ypos: 9 },
  { number: 102, symbol: 'No', xpos: 16, ypos: 9 }, { number: 103, symbol: 'Lr', xpos: 17, ypos: 9 },
];

export const PERIODIC_TABLE_FULL: PeriodicElementFull[] = ELEMENTS_RAW.map((e) => ({
  ...e,
  name: FR_NAMES[e.number] ?? e.symbol,
}));

/** Éléments "importants" pour la médecine / biochimie */
export const IMPORTANT_ELEMENT_NUMBERS = [1, 6, 7, 8, 9, 11, 12, 15, 16, 17, 19, 20, 26, 29, 30, 53, 79, 80];

export type ElementFilterPreset =
  | 'first14'
  | 'first20'
  | 'first36'
  | 'first54'
  | 'important'
  | 'main_only' // Sans lanthanides/actinides
  | 'all';

export function getElementsByPreset(preset: ElementFilterPreset): PeriodicElementFull[] {
  const all = PERIODIC_TABLE_FULL;
  switch (preset) {
    case 'first14':
      return all.filter((e) => e.number <= 14);
    case 'first20':
      return all.filter((e) => e.number <= 20);
    case 'first36':
      return all.filter((e) => e.number <= 36);
    case 'first54':
      return all.filter((e) => e.number <= 54);
    case 'important':
      return all.filter((e) => IMPORTANT_ELEMENT_NUMBERS.includes(e.number));
    case 'main_only':
      return all.filter((e) => e.ypos <= 7);
    case 'all':
    default:
      return all;
  }
}
