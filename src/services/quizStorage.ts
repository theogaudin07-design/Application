/**
 * Historique des quiz : scores et sessions
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUIZ_HISTORY_KEY = '@quiz_history';
const QUIZ_SCORE_FORMAT_KEY = '@quiz_score_format';

/** 'sur20' | 'percent' - affichage du score */
export type QuizScoreFormat = 'sur20' | 'percent';

export async function getQuizScoreFormat(): Promise<QuizScoreFormat> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_SCORE_FORMAT_KEY);
    return (raw === 'sur20' || raw === 'percent') ? raw : 'percent';
  } catch {
    return 'percent';
  }
}

export async function setQuizScoreFormat(format: QuizScoreFormat): Promise<void> {
  await AsyncStorage.setItem(QUIZ_SCORE_FORMAT_KEY, format);
}

export function formatQuizScore(score: number, total: number, format: QuizScoreFormat): string {
  if (format === 'sur20') {
    const sur20 = total > 0 ? Math.round((score / total) * 20 * 10) / 10 : 0;
    return `${sur20}/20`;
  }
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  return `${pct}%`;
}

export interface QuizSession {
  id: string;
  themeId: string;
  themeLabel: string;
  score: number;
  total: number;
  date: string; // ISO
}

export async function loadQuizHistory(): Promise<QuizSession[]> {
  try {
    const raw = await AsyncStorage.getItem(QUIZ_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveQuizSession(session: QuizSession): Promise<void> {
  const history = await loadQuizHistory();
  history.unshift(session);
  const trimmed = history.slice(0, 100); // Garder les 100 derniers
  await AsyncStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(trimmed));
}

export function generateSessionId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
