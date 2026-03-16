/**
 * Acides aminés - 20 standards + 9 essentiels
 * Pour le jeu : nom ↔ code 3 lettres
 */
export interface AminoAcid {
  name: string;
  code3: string;
  code1: string;
  essential?: boolean;
}

export const AMINO_ACIDS: AminoAcid[] = [
  { name: 'Alanine', code3: 'Ala', code1: 'A' },
  { name: 'Arginine', code3: 'Arg', code1: 'R' },
  { name: 'Asparagine', code3: 'Asn', code1: 'N' },
  { name: 'Acide aspartique', code3: 'Asp', code1: 'D' },
  { name: 'Cystéine', code3: 'Cys', code1: 'C' },
  { name: 'Glutamine', code3: 'Gln', code1: 'Q' },
  { name: 'Acide glutamique', code3: 'Glu', code1: 'E' },
  { name: 'Glycine', code3: 'Gly', code1: 'G' },
  { name: 'Histidine', code3: 'His', code1: 'H', essential: true },
  { name: 'Isoleucine', code3: 'Ile', code1: 'I', essential: true },
  { name: 'Leucine', code3: 'Leu', code1: 'L', essential: true },
  { name: 'Lysine', code3: 'Lys', code1: 'K', essential: true },
  { name: 'Méthionine', code3: 'Met', code1: 'M', essential: true },
  { name: 'Phénylalanine', code3: 'Phe', code1: 'F', essential: true },
  { name: 'Proline', code3: 'Pro', code1: 'P' },
  { name: 'Sérine', code3: 'Ser', code1: 'S' },
  { name: 'Thréonine', code3: 'Thr', code1: 'T', essential: true },
  { name: 'Tryptophane', code3: 'Trp', code1: 'W', essential: true },
  { name: 'Tyrosine', code3: 'Tyr', code1: 'Y' },
  { name: 'Valine', code3: 'Val', code1: 'V', essential: true },
];

export const ESSENTIAL_AMINO_ACIDS = AMINO_ACIDS.filter((a) => a.essential);
