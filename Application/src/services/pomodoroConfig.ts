/**
 * Configuration Pomodoro - Durées personnalisables
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@pomodoro_config';

export interface PomodoroConfig {
  workMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  /** ID de la piste sonore (vide = aucun) */
  ambientSoundId: string;
}

const DEFAULT: PomodoroConfig = {
  workMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  ambientSoundId: '',
};

export async function loadPomodoroConfig(): Promise<PomodoroConfig> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PomodoroConfig>;
      return {
        workMinutes: Math.max(5, Math.min(60, parsed.workMinutes ?? DEFAULT.workMinutes)),
        shortBreakMinutes: Math.max(1, Math.min(30, parsed.shortBreakMinutes ?? DEFAULT.shortBreakMinutes)),
        longBreakMinutes: Math.max(5, Math.min(45, parsed.longBreakMinutes ?? DEFAULT.longBreakMinutes)),
        ambientSoundId: typeof parsed.ambientSoundId === 'string' ? parsed.ambientSoundId : '',
      };
    }
  } catch {}
  return { ...DEFAULT };
}

export async function savePomodoroConfig(config: PomodoroConfig): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(config));
}
