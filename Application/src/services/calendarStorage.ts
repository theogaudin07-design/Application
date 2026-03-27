/**
 * Calendrier - méthode de répétition espacée
 * SM-2, méthode des J (J1, J2, J7, J30), ou personnalisé
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const CALENDAR_METHOD_KEY = '@calendar_srs_method';

export type SRSMethodType = 'sm2' | 'method_j' | 'custom';

export interface MethodJConfig {
  intervals: number[]; // ex. [1, 2, 7, 30] = J1, J2, J7, J30
}

export interface CalendarMethodConfig {
  type: SRSMethodType;
  /** Pour method_j : intervalles en jours */
  methodJIntervals?: number[];
  /** Pour custom : intervalles personnalisés */
  customIntervals?: number[];
}

const DEFAULT_METHOD_J: number[] = [1, 2, 7, 30];

export async function loadCalendarMethod(): Promise<CalendarMethodConfig> {
  try {
    const raw = await AsyncStorage.getItem(CALENDAR_METHOD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CalendarMethodConfig;
      return {
        type: parsed.type ?? 'sm2',
        methodJIntervals: parsed.methodJIntervals ?? DEFAULT_METHOD_J,
        customIntervals: parsed.customIntervals ?? DEFAULT_METHOD_J,
      };
    }
  } catch {}
  return {
    type: 'sm2',
    methodJIntervals: DEFAULT_METHOD_J,
    customIntervals: DEFAULT_METHOD_J,
  };
}

export async function saveCalendarMethod(config: CalendarMethodConfig): Promise<void> {
  await AsyncStorage.setItem(CALENDAR_METHOD_KEY, JSON.stringify(config));
}
