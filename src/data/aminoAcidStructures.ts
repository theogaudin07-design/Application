/**
 * Acides aminés - structures développées, semi-développées, chaîne latérale R
 * Pour le jeu structure et le visualiseur 3D
 */
export interface AminoAcidStructure {
  name: string;
  code3: string;
  code1: string;
  essential?: boolean;
  /** Formule semi-développée : H₂N-CH(R)-COOH */
  formulaSemi: string;
  /** Chaîne latérale R en semi-développé */
  rGroup: string;
  /** Composants clés de R pour le jeu (ex: "méthyle", "hydroxyle") */
  rComponents: string[];
  /** Couleur R en 3D (hex) */
  rColor: string;
}

export const AMINO_ACID_STRUCTURES: AminoAcidStructure[] = [
  { name: 'Glycine', code3: 'Gly', code1: 'G', formulaSemi: 'H₂N-CH₂-COOH', rGroup: '–H', rComponents: ['hydrogène'], rColor: '#94a3b8' },
  { name: 'Alanine', code3: 'Ala', code1: 'A', formulaSemi: 'H₂N-CH(CH₃)-COOH', rGroup: '–CH₃', rComponents: ['méthyle'], rColor: '#cbd5e1' },
  { name: 'Valine', code3: 'Val', code1: 'V', essential: true, formulaSemi: 'H₂N-CH(CH(CH₃)₂)-COOH', rGroup: '–CH(CH₃)₂', rComponents: ['méthyle', 'méthyle', 'carbone tertiaire'], rColor: '#94a3b8' },
  { name: 'Leucine', code3: 'Leu', code1: 'L', essential: true, formulaSemi: 'H₂N-CH(CH₂CH(CH₃)₂)-COOH', rGroup: '–CH₂CH(CH₃)₂', rComponents: ['méthylène', 'méthyle', 'méthyle'], rColor: '#94a3b8' },
  { name: 'Isoleucine', code3: 'Ile', code1: 'I', essential: true, formulaSemi: 'H₂N-CH(CH(CH₃)CH₂CH₃)-COOH', rGroup: '–CH(CH₃)CH₂CH₃', rComponents: ['méthyle', 'éthyle'], rColor: '#94a3b8' },
  { name: 'Proline', code3: 'Pro', code1: 'P', formulaSemi: 'HN-(CH₂)₃-CH-COOH', rGroup: 'cycle pyrrolidine', rComponents: ['cycle', 'azote secondaire'], rColor: '#f59e0b' },
  { name: 'Phénylalanine', code3: 'Phe', code1: 'F', essential: true, formulaSemi: 'H₂N-CH(CH₂-C₆H₅)-COOH', rGroup: '–CH₂-C₆H₅', rComponents: ['benzène', 'méthylène'], rColor: '#a78bfa' },
  { name: 'Tryptophane', code3: 'Trp', code1: 'W', essential: true, formulaSemi: 'H₂N-CH(CH₂-indole)-COOH', rGroup: '–CH₂-indole', rComponents: ['indole', 'cycle aromatique'], rColor: '#c084fc' },
  { name: 'Sérine', code3: 'Ser', code1: 'S', formulaSemi: 'H₂N-CH(CH₂OH)-COOH', rGroup: '–CH₂OH', rComponents: ['hydroxyle', 'méthylène'], rColor: '#22c55e' },
  { name: 'Thréonine', code3: 'Thr', code1: 'T', essential: true, formulaSemi: 'H₂N-CH(CH(OH)CH₃)-COOH', rGroup: '–CH(OH)CH₃', rComponents: ['hydroxyle', 'méthyle'], rColor: '#22c55e' },
  { name: 'Cystéine', code3: 'Cys', code1: 'C', formulaSemi: 'H₂N-CH(CH₂SH)-COOH', rGroup: '–CH₂SH', rComponents: ['thiol', 'soufre'], rColor: '#eab308' },
  { name: 'Tyrosine', code3: 'Tyr', code1: 'Y', formulaSemi: 'H₂N-CH(CH₂-C₆H₄OH)-COOH', rGroup: '–CH₂-C₆H₄OH', rComponents: ['phénol', 'benzène', 'hydroxyle'], rColor: '#38bdf8' },
  { name: 'Asparagine', code3: 'Asn', code1: 'N', formulaSemi: 'H₂N-CH(CH₂CONH₂)-COOH', rGroup: '–CH₂CONH₂', rComponents: ['amide', 'carboxyle'], rColor: '#f472b6' },
  { name: 'Glutamine', code3: 'Gln', code1: 'Q', formulaSemi: 'H₂N-CH(CH₂CH₂CONH₂)-COOH', rGroup: '–CH₂CH₂CONH₂', rComponents: ['amide', 'méthylène'], rColor: '#f472b6' },
  { name: 'Acide aspartique', code3: 'Asp', code1: 'D', formulaSemi: 'H₂N-CH(CH₂COOH)-COOH', rGroup: '–CH₂COOH', rComponents: ['carboxyle', 'acide'], rColor: '#ef4444' },
  { name: 'Acide glutamique', code3: 'Glu', code1: 'E', formulaSemi: 'H₂N-CH(CH₂CH₂COOH)-COOH', rGroup: '–CH₂CH₂COOH', rComponents: ['carboxyle', 'acide'], rColor: '#ef4444' },
  { name: 'Lysine', code3: 'Lys', code1: 'K', essential: true, formulaSemi: 'H₂N-CH((CH₂)₄NH₂)-COOH', rGroup: '–(CH₂)₄NH₂', rComponents: ['amine', 'ammonium'], rColor: '#6366f1' },
  { name: 'Arginine', code3: 'Arg', code1: 'R', formulaSemi: 'H₂N-CH((CH₂)₃NHC(NH)NH₂)-COOH', rGroup: '–(CH₂)₃-guanidine', rComponents: ['guanidine', 'amine'], rColor: '#6366f1' },
  { name: 'Histidine', code3: 'His', code1: 'H', essential: true, formulaSemi: 'H₂N-CH(CH₂-imidazole)-COOH', rGroup: '–CH₂-imidazole', rComponents: ['imidazole', 'cycle hétérocyclique'], rColor: '#8b5cf6' },
  { name: 'Méthionine', code3: 'Met', code1: 'M', essential: true, formulaSemi: 'H₂N-CH((CH₂)₂SCH₃)-COOH', rGroup: '–(CH₂)₂SCH₃', rComponents: ['thioéther', 'soufre', 'méthyle'], rColor: '#eab308' },
];
