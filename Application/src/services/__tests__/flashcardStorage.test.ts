/**
 * Tests flashcardStorage
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadCustomDecks, saveCustomDecks, generateId } from '../flashcardStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

describe('flashcardStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loadCustomDecks', () => {
    it('retourne [] si vide', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
      const decks = await loadCustomDecks();
      expect(decks).toEqual([]);
    });

    it('parse et retourne les decks sauvegardés', async () => {
      const mockDecks = [{ id: 'd1', title: 'Test', description: '', cards: [] }];
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(mockDecks));
      const decks = await loadCustomDecks();
      expect(decks).toEqual(mockDecks);
    });

    it('retourne [] en cas d\'erreur de parse', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValue('invalid json');
      const decks = await loadCustomDecks();
      expect(decks).toEqual([]);
    });
  });

  describe('saveCustomDecks', () => {
    it('sauvegarde les decks', async () => {
      const decks = [{ id: 'd1', title: 'Test', description: '', cards: [] }];
      await saveCustomDecks(decks);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@flashcard_custom_decks',
        JSON.stringify(decks)
      );
    });
  });

  describe('generateId', () => {
    it('génère un id non vide', () => {
      const id = generateId();
      expect(id).toBeTruthy();
      expect(typeof id).toBe('string');
    });

    it('génère des ids différents', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 10; i++) {
        ids.add(generateId());
      }
      expect(ids.size).toBe(10);
    });
  });
});
