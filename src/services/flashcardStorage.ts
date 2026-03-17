/**
 * Stockage des decks et cartes personnalisés
 * Export / Import pour partage de decks
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import type { FlashcardDeck } from '../data/flashcardDecks';

const CUSTOM_DECKS_KEY = '@flashcard_custom_decks';

export const DECK_EXPORT_VERSION = 1;

export interface ExportedDeck {
  version: number;
  exportedAt: string;
  deck: FlashcardDeck;
}

export function exportDeckToJson(deck: FlashcardDeck): string {
  const data: ExportedDeck = {
    version: DECK_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    deck: {
      ...deck,
      id: deck.id,
      cards: deck.cards.map((c) => ({ ...c })),
    },
  };
  return JSON.stringify(data, null, 2);
}

export function parseImportedDeck(json: string): FlashcardDeck | null {
  try {
    const data = JSON.parse(json) as ExportedDeck | FlashcardDeck;
    const deck = 'deck' in data ? data.deck : data;
    if (!deck || !Array.isArray(deck.cards)) return null;
    const cards = deck.cards.map((c) => ({
      id: c.id || generateId(),
      front: String(c.front ?? ''),
      back: String(c.back ?? ''),
      example: c.example ? String(c.example) : undefined,
    }));
    return {
      id: 'custom-' + generateId(),
      title: String(deck.title ?? 'Deck importé'),
      description: String(deck.description ?? ''),
      cards,
      folderId: null,
    };
  } catch {
    return null;
  }
}

export async function shareDeck(deck: FlashcardDeck): Promise<boolean> {
  try {
    const json = exportDeckToJson(deck);
    const filename = `deck-${deck.title.replace(/[^a-zA-Z0-9]/g, '-')}.json`;
    const path = `${FileSystem.cacheDirectory}${filename}`;
    await FileSystem.writeAsStringAsync(path, json, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(path, {
        mimeType: 'application/json',
        dialogTitle: `Partager "${deck.title}"`,
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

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
