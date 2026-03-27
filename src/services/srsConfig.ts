/**
 * Configuration SRS (répétition espacée) personnalisable
 * Intervalles, facteur de facilité, etc.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const SRS_CONFIG_KEY = '@srs_config';

export interface SRSConfig {
  /** Intervalle en jours après 1er succès */
  firstInterval: number;
  /** Intervalle en jours après 2ème succès */
  secondInterval: number;
  /** Intervalle "Très bien" (Easy) en jours - défaut 2 */
  easyInterval: number;
  /** Facteur de facilité initial */
  initialEaseFactor: number;
  /** Facteur de facilité minimum */
  minEaseFactor: number;
  /** Qualité minimum pour réussir (0-5) */
  qualityMinPass: number;
}

export const DEFAULT_SRS_CONFIG: SRSConfig = {
  firstInterval: 1,
  secondInterval: 6,
  easyInterval: 2,
  initialEaseFactor: 2.5,
  minEaseFactor: 1.3,
  qualityMinPass: 3,
};

export async function loadSRSConfig(): Promise<SRSConfig> {
  try {
    const raw = await AsyncStorage.getItem(SRS_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SRSConfig>;
      return { ...DEFAULT_SRS_CONFIG, ...parsed };
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_SRS_CONFIG;
}

export async function saveSRSConfig(config: Partial<SRSConfig>): Promise<void> {
  const current = await loadSRSConfig();
  const merged = { ...current, ...config };
  await AsyncStorage.setItem(SRS_CONFIG_KEY, JSON.stringify(merged));
}
