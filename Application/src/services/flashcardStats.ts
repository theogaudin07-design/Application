/**
 * Statistiques flashcards - cartes à réviser aujourd'hui (FSRS)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_DECKS } from '../data/flashcardDecks';
import { loadCustomDecks } from './flashcardStorage';

const REVIEWS_KEY = '@flashcard_reviews';

function isFSRSFormat(s: unknown): s is { due: string; reps?: number; state?: number } {
  return typeof s === 'object' && s != null && 'due' in s && typeof (s as any).due === 'string';
}

function isDueFSRS(state: { due: string; reps?: number; state?: number }, now: Date): boolean {
  if (!state.reps && !state.state) return true; // jamais vue
  return new Date(state.due) <= now;
}

/** Compte les cartes déjà révisées (présentes dans les reviews) */
export async function getCardsReviewedCount(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(REVIEWS_KEY);
    const reviews: Record<string, unknown> = raw ? JSON.parse(raw) : {};
    return Object.keys(reviews).length;
  } catch {
    return 0;
  }
}

/** Compte les cartes dues aujourd'hui (FSRS ou ancien format SM-2) */
export async function getCardsDueCount(): Promise<number> {
  try {
    const [reviewsRaw, customDecks] = await Promise.all([
      AsyncStorage.getItem(REVIEWS_KEY),
      loadCustomDecks(),
    ]);
    const reviews: Record<string, unknown> = reviewsRaw ? JSON.parse(reviewsRaw) : {};
    const allDecks = [...DEFAULT_DECKS, ...customDecks];
    const now = new Date();
    now.setHours(23, 59, 59, 999);

    let due = 0;
    for (const deck of allDecks) {
      for (const card of deck.cards) {
        const state = reviews[card.id];
        if (!state) {
          due++;
        } else if (isFSRSFormat(state)) {
          if (isDueFSRS(state, now)) due++;
        } else {
          // Ancien format SM-2
          const s = state as { lastReview?: string; interval?: number };
          const lastReview = s.lastReview ? new Date(s.lastReview) : null;
          if (!lastReview) due++;
          else {
            const next = new Date(lastReview);
            next.setDate(next.getDate() + (s.interval || 1));
            if (next <= now) due++;
          }
        }
      }
    }
    return due;
  } catch {
    return 0;
  }
}
