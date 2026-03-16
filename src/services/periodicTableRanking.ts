/**
 * Classement de rapidité - Jeu Tableau Périodique
 * Stockage local AsyncStorage
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const RANKING_KEY = '@periodic_table_ranking';

export interface RankingEntry {
  id: string;
  correct: number;
  wrong: number;
  total: number;
  timeMs: number;
  preset: string;
  date: string; // ISO
}

export async function getRankings(preset?: string): Promise<RankingEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(RANKING_KEY);
    const list: RankingEntry[] = raw ? JSON.parse(raw) : [];
    const filtered = preset ? list.filter((r) => r.preset === preset) : list;
    return filtered.sort((a, b) => a.timeMs - b.timeMs).slice(0, 50);
  } catch {
    return [];
  }
}

export async function addRanking(entry: Omit<RankingEntry, 'id'>): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(RANKING_KEY);
    const list: RankingEntry[] = raw ? JSON.parse(raw) : [];
    list.push({
      ...entry,
      id: Date.now().toString() + Math.random().toString(36).slice(2),
    });
    await AsyncStorage.setItem(RANKING_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}
