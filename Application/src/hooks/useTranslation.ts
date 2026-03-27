/**
 * Hook useTranslation - fournit les traductions selon la langue de l'utilisateur
 */
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { getTranslations, interpolate, type TranslationKeys } from '../i18n/translations';

export function useTranslation() {
  const { preferences } = useUserPreferences();
  const t = getTranslations(preferences.language);
  const locale = (['fr', 'en', 'es', 'zh', 'ar'].includes(preferences.language) ? preferences.language : 'fr') as 'fr' | 'en' | 'es' | 'zh' | 'ar';

  /** Interpolation pour chaînes avec {n}, {name}, etc. */
  const i = (str: string, params: Record<string, string | number>) => interpolate(str, params);

  return { t, locale, i };
}
