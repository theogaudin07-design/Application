/**
 * Fiches de synthèse par chapitre
 * Contenu filtré par niveau (collège, lycée, médecine)
 */
import type { ContentLevel } from './contentLevels';

export interface StudySheet {
  id: string;
  title: string;
  chapter: string;
  content: string;
  level: ContentLevel;
  order: number;
}

export const STUDY_SHEETS: StudySheet[] = [
  {
    id: 'sheet-1',
    title: 'Les acides aminés essentiels',
    chapter: 'Biochimie',
    level: 'college',
    order: 1,
    content: `## Les 9 acides aminés essentiels

L'organisme ne peut pas les synthétiser, ils doivent être apportés par l'alimentation.

| Acide aminé | Code 3 | Propriété |
|-------------|--------|-----------|
| Leucine     | Leu    | Branché   |
| Isoleucine  | Ile    | Branché   |
| Valine      | Val    | Branché   |
| Lysine      | Lys    | Basique   |
| Méthionine  | Met    | Soufré    |
| Phénylalanine | Phe  | Aromatique|
| Thréonine   | Thr    | Hydroxylé  |
| Tryptophane | Trp    | Aromatique|
| Histidine   | His    | Basique   |

**Rôle** : Synthèse des protéines, métabolisme.`,
  },
  {
    id: 'sheet-2',
    title: 'Tableau périodique - Éléments essentiels',
    chapter: 'Chimie',
    level: 'college',
    order: 2,
    content: `## Éléments courants en biologie

| Symbole | Nom      | Numéro atomique |
|---------|----------|-----------------|
| H       | Hydrogène| 1               |
| C       | Carbone  | 6               |
| N       | Azote    | 7               |
| O       | Oxygène  | 8               |
| P       | Phosphore| 15              |
| S       | Soufre   | 16              |
| Na      | Sodium   | 11              |
| K       | Potassium| 19              |
| Ca      | Calcium  | 20              |
| Fe      | Fer      | 26              |

**Macro-éléments** : C, H, O, N, P, S (constituants majeurs des molécules organiques)`,
  },
  {
    id: 'sheet-3',
    title: 'Anatomie du cœur',
    chapter: 'Anatomie',
    level: 'lycee',
    order: 3,
    content: `## Structure du cœur

**4 cavités** :
- 2 oreillettes (recevoir le sang)
- 2 ventricules (éjecter le sang)

**Valvules** :
- Tricuspide (OD → VG)
- Mitrale (OG → VG)
- Pulmonaire (VG → artère pulmonaire)
- Aortique (VG → aorte)

**Circulation** :
- Petit cercle : cœur → poumons → cœur
- Grand cercle : cœur → corps → cœur`,
  },
  {
    id: 'sheet-4',
    title: 'Physiologie cardiaque',
    chapter: 'Physiologie',
    level: 'lycee',
    order: 4,
    content: `## Paramètres cardiaques

**Fréquence cardiaque** : 60-100 bpm au repos

**Débit cardiaque** = FC × Volume d'éjection systolique

**Cycle cardiaque** :
1. Systole auriculaire
2. Systole ventriculaire
3. Diastole

**Pression artérielle** : 120/80 mmHg (systolique/diastolique)`,
  },
  {
    id: 'sheet-5',
    title: 'Sémiologie - Examen clinique',
    chapter: 'Médecine',
    level: 'medecine',
    order: 5,
    content: `## Méthode d'examen clinique

**Inspection** : Aspect général, déformations, cicatrices

**Palpation** : Masse, douleur, chaleur

**Percussion** : Matité, tympanisme

**Auscultation** : Souffles, bruits

**Signes vitaux** : FC, TA, Temp, SpO2, FR

**Hiérarchisation** : Anamnèse → Examen → Hypothèses → Examens complémentaires`,
  },
];

export function getStudySheetsForLevel(userLevel: ContentLevel): StudySheet[] {
  const order = { college: 0, lycee: 1, medecine: 2 };
  const max = order[userLevel];
  return STUDY_SHEETS
    .filter((s) => order[s.level] <= max)
    .sort((a, b) => a.order - b.order);
}
