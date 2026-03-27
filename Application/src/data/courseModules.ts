/**
 * Modules de cours - Structure type Skool
 * Dossiers (folders) contenant plusieurs vidéos
 * Chaque vidéo a un résumé éditable en dessous
 */
import type { VideoSource } from 'expo-video';
import type { ContentLevel } from './contentLevels';

export type LessonSummaryI18n = { fr: string; en: string; es: string };

export interface CourseLesson {
  id: string;
  title: string;
  videoSource: VideoSource;
  duration?: string;
  /** Résumé par défaut (FR/EN/ES) - peut être écrasé par l'utilisateur */
  defaultSummary: LessonSummaryI18n;
  order: number;
}

/** Langues avec texte dédié ; zh/ar utilisent l’anglais en repli */
export function getLessonDefaultSummary(lesson: CourseLesson, lang: string): string {
  const s = lesson.defaultSummary;
  if (typeof s === 'string') return s;
  const key = lang === 'zh' || lang === 'ar' ? 'en' : lang;
  if (key === 'fr' || key === 'en' || key === 'es') return s[key] ?? s.fr ?? s.en ?? s.es;
  return s.fr ?? s.en ?? s.es;
}

export interface CourseFolder {
  id: string;
  title: string;
  description?: string;
  icon: string;
  category?: string;
  order: number;
  level?: ContentLevel;
  lessons: CourseLesson[];
}

/** Dossiers de cours - structure type Skool */
export const COURSE_FOLDERS: CourseFolder[] = [
  {
    id: 'biochimie',
    title: 'Biochimie',
    description: 'Acides aminés, protéines, métabolisme',
    icon: '🧬',
    category: 'Sciences',
    order: 1,
    level: 'college',
    lessons: [
      {
        id: 'bio-intro',
        title: 'Introduction à la biochimie',
        videoSource: require('../../assets/videos/intro-biochimie.mp4'),
        duration: '10:00',
        defaultSummary: {
          fr: "• La biochimie étudie les réactions chimiques dans les organismes vivants.\n• Interface biologie / chimie : structure des molécules et métabolisme.\n• 4 macromolécules : protéines, glucides, lipides, acides nucléiques.\n• Applications : médecine, pharmacologie, nutrition.",
          en: "• Biochemistry studies chemical reactions in living organisms.\n• Interface between biology and chemistry: molecular structure and metabolism.\n• 4 main macromolecules: proteins, carbohydrates, lipids, nucleic acids.\n• Applications: medicine, pharmacology, nutrition.",
          es: "• La bioquímica estudia las reacciones químicas en organismos vivos.\n• Interfaz biología/química: estructura molecular y metabolismo.\n• 4 macromoléculas: proteínas, glúcidos, lípidos, ácidos nucleicos.\n• Aplicaciones: medicina, farmacología, nutrición.",
        },
        order: 1,
      },
      {
        id: 'bio-acides',
        title: 'Les acides aminés - Structure et propriétés',
        videoSource: require('../../assets/videos/acides-amines.mp4'),
        duration: '15:30',
        defaultSummary: {
          fr: "• Structure commune : groupe amine (-NH₂), carboxyle (-COOH), chaîne latérale (R).\n• 20 acides aminés standards codés par l'ADN.\n• Classification : polaires, apolaires, chargés, aromatiques.\n• Liaison peptidique : -CO-NH- entre deux acides aminés.",
          en: "• Common structure: amine (-NH₂), carboxyl (-COOH), side chain (R).\n• 20 standard amino acids encoded by DNA.\n• Classification: polar, nonpolar, charged, aromatic.\n• Peptide bond: -CO-NH- between two amino acids.",
          es: "• Estructura común: grupo amino (-NH₂), carboxilo (-COOH), cadena lateral (R).\n• 20 aminoácidos estándar codificados por el ADN.\n• Clasificación: polares, apolares, cargados, aromáticos.\n• Enlace peptídico: -CO-NH- entre dos aminoácidos.",
        },
        order: 2,
      },
    ],
  },
  {
    id: 'chimie',
    title: 'Chimie',
    description: 'Tableau périodique, liaisons',
    icon: '⚗️',
    category: 'Sciences',
    order: 2,
    level: 'college',
    lessons: [
      {
        id: 'chimie-tableau',
        title: 'Le tableau périodique - Rappels',
        videoSource: require('../../assets/videos/tableau-periodique.mp4'),
        duration: '8:45',
        defaultSummary: {
          fr: "• Classement par numéro atomique (Z) croissant.\n• Périodes = lignes (même nombre de couches électroniques).\n• Groupes = colonnes (propriétés similaires).\n• Métaux à gauche, non-métaux à droite, métalloïdes en diagonale.",
          en: "• Arranged by increasing atomic number (Z).\n• Periods = rows (same number of electron shells).\n• Groups = columns (similar properties).\n• Metals left, nonmetals right, metalloids along diagonal.",
          es: "• Ordenado por número atómico (Z) creciente.\n• Períodos = filas (mismo número de capas electrónicas).\n• Grupos = columnas (propiedades similares).\n• Metales a la izquierda, no metales a la derecha.",
        },
        order: 1,
      },
    ],
  },
  {
    id: 'personnel',
    title: 'Mes vidéos',
    description: 'Vidéos personnalisées',
    icon: '📁',
    category: 'Personnel',
    order: 3,
    lessons: [
      {
        id: 'custom-1',
        title: 'Ma vidéo',
        videoSource: require('../../assets/videos/2020.12.25.2.mp4'),
        duration: '—',
        defaultSummary: {
          fr: "Vidéo personnalisée. Note ici les points clés pour tes révisions : concepts importants, formules, schémas à retenir.",
          en: "Custom video. Note key points for revision: important concepts, formulas, diagrams to remember.",
          es: "Vídeo personalizado. Anota aquí los puntos clave para repasar: conceptos, fórmulas, esquemas.",
        },
        order: 1,
      },
    ],
  },
];

/** Ancienne structure plate pour rétrocompatibilité */
export interface CourseModule {
  id: string;
  title: string;
  videoSource: VideoSource;
  duration?: string;
  summary: string;
  category?: string;
  order: number;
  level?: ContentLevel;
}

export const COURSE_MODULES: CourseModule[] = COURSE_FOLDERS.flatMap((f) =>
  f.lessons.map((l) => ({
    id: l.id,
    title: l.title,
    videoSource: l.videoSource,
    duration: l.duration,
    summary: typeof l.defaultSummary === 'string' ? l.defaultSummary : l.defaultSummary.fr,
    category: f.category,
    order: f.order * 100 + l.order,
    level: f.level,
  }))
);
