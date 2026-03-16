/**
 * Données onboarding - Langues et niveau (1 seul affiché pour l'instant)
 */
export const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'zh', label: '中文', flag: '🇨🇳' },
] as const;

export const COUNTRIES = [
  { code: 'FR', label: 'France', flag: '🇫🇷' },
  { code: 'BE', label: 'Belgique', flag: '🇧🇪' },
  { code: 'CH', label: 'Suisse', flag: '🇨🇭' },
  { code: 'CA', label: 'Canada', flag: '🇨🇦' },
  { code: 'OTHER', label: 'Autre', flag: '🌍' },
] as const;

/** Un seul niveau affiché pour l'instant - tout le contenu visible */
export const FRANCE_LEVELS = [
  { id: 'terminale', label: 'Terminale / Lycée / Médecine', order: 1 },
] as const;

export const BELGIUM_LEVELS = [
  { id: 'bachelier', label: 'Secondaire / Bachelier / Médecine', order: 1 },
] as const;

export const CANADA_LEVELS = [
  { id: 'uni', label: 'Secondaire / Cégep / Université', order: 1 },
] as const;

export const OTHER_LEVELS = [
  { id: 'university', label: 'Lycée / Université', order: 1 },
] as const;

export function getLevelsForCountry(countryCode: string) {
  switch (countryCode) {
    case 'FR': return [...FRANCE_LEVELS];
    case 'BE':
    case 'CH': return [...BELGIUM_LEVELS];
    case 'CA': return [...CANADA_LEVELS];
    default: return [...OTHER_LEVELS];
  }
}

/** Onglets simplifiés - 5 onglets pour tous */
export const VISIBLE_TABS = ['Accueil', 'Apprendre', 'Créer', 'Créature', 'Profil'] as const;

export function getVisibleTabs(_levelId?: string): string[] {
  return [...VISIBLE_TABS];
}
