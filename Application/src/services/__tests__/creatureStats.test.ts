/**
 * Tests creatureStats
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCreatureStats, addStudyMinutes, addCorrectAnswers } from '../creatureStats';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('creatureStats', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  });

  describe('getCreatureStats', () => {
    it('retourne les stats par défaut si vide', async () => {
      const stats = await getCreatureStats();
      expect(stats.totalStudyMinutes).toBe(0);
      expect(stats.correctAnswers).toBe(0);
      expect(stats.level).toBe(1);
      expect(stats.createdAt).toBeDefined();
    });

    it('retourne les stats sauvegardées', async () => {
      const saved = { totalStudyMinutes: 50, correctAnswers: 10, level: 1, createdAt: '2024-01-01' };
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(saved));
      const stats = await getCreatureStats();
      expect(stats.totalStudyMinutes).toBe(50);
      expect(stats.correctAnswers).toBe(10);
    });
  });

  describe('addStudyMinutes', () => {
    it('ajoute les minutes et sauvegarde', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      const next = await addStudyMinutes(25);
      expect(next.totalStudyMinutes).toBe(25);
      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });

    it('cumule avec les stats existantes', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
        JSON.stringify({ totalStudyMinutes: 30, correctAnswers: 0, level: 1, createdAt: '2024-01-01' })
      );
      const next = await addStudyMinutes(20);
      expect(next.totalStudyMinutes).toBe(50);
    });
  });

  describe('addCorrectAnswers', () => {
    it('ajoute les bonnes réponses', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      const next = await addCorrectAnswers(3);
      expect(next.correctAnswers).toBe(3);
    });
  });
});
