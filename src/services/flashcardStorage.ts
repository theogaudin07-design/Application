/**
 * Stockage des decks et cartes personnalisés
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FlashcardDeck } from '../data/flashcardDecks';

const CUSTOM_DECKS_KEY = '@flashcard_custom_decks';

export async function loadCustomDecks(): Promise<FlashcardDeck[]> {
  try {
    const raw = await AsyncStorage.getItem(CUSTOM_DECKS_KEY);
    const decks = raw ? JSON.parse(raw) : [];
    return Array.isArray(decks) ? decks : [];
  } catch {
    return [];
  }
}

export async function saveCustomDecks(decks: FlashcardDeck[]): Promise<void> {
  await AsyncStorage.setItem(CUSTOM_DECKS_KEY, JSON.stringify(decks));
}

export async function updateDeckFolder(deckId: string, folderId: string | null): Promise<void> {
  const decks = await loadCustomDecks();
  const idx = decks.findIndex((d) => d.id === deckId);
  if (idx >= 0) {
    decks[idx] = { ...decks[idx], folderId };
    await saveCustomDecks(decks);
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
