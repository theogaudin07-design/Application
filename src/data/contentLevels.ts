/**
 * Contenu par niveau scolaire
 * Filtrage : collège | lycée | médecine
 * Chaque contenu (quiz, fiches, decks, modules) a un niveau minimum requis
 */

export type ContentLevel = 'college' | 'lycee' | 'medecine';

/** Ordre des niveaux (le plus bas = 0) */
export const LEVEL_ORDER: Record<ContentLevel, number> = {
  college: 0,
  lycee: 1,
  medecine: 2,
};

/** Mapping niveau onboarding FR → ContentLevel */
export const SCHOOL_LEVEL_TO_CONTENT: Record<string, ContentLevel> = {
  // France
  college: 'college',
  seconde: 'lycee',
  premiere: 'lycee',
  terminale: 'lycee',
  med1: 'medecine',
  'med2+': 'medecine',
  // Belgique / Suisse
  secondaire: 'college',
  bachelier: 'lycee',
  med: 'medecine',
  // Canada
  highschool: 'college',
  cegep: 'lycee',
  uni: 'medecine',
  // Autre
  university: 'medecine',
};

export function getContentLevel(schoolLevelId: string): ContentLevel {
  return SCHOOL_LEVEL_TO_CONTENT[schoolLevelId] ?? 'lycee';
}

export function isContentAvailable(schoolLevelId: string, minLevel: ContentLevel): boolean {
  const userLevel = getContentLevel(schoolLevelId);
  return LEVEL_ORDER[userLevel] >= LEVEL_ORDER[minLevel];
}

/** Filtre les items avec level optionnel selon le niveau utilisateur */
export function filterByLevel<T extends { level?: ContentLevel }>(
  items: T[],
  userLevel: ContentLevel
): T[] {
  return items.filter((item) => {
    const min = item.level ?? 'college';
    return LEVEL_ORDER[userLevel] >= LEVEL_ORDER[min];
  });
}
