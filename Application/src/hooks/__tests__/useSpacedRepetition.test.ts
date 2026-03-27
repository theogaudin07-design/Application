/**
 * Tests FSRS - Répétition espacée
 * Sans SRSConfigProvider : useSRSConfigOptional() est undefined → defaults FSRS dans le hook
 */
import { renderHook } from '@testing-library/react-native';
import {
  getInitialCardState,
  useSpacedRepetition,
  type CardReviewState,
} from '../useSpacedRepetition';

describe('useSpacedRepetition / FSRS', () => {
  describe('getInitialCardState', () => {
    it('retourne l\'état initial avec due et reps=0', () => {
      const state = getInitialCardState();
      expect(state.due).toBeDefined();
      expect(state.reps).toBe(0);
      expect(state.stability).toBeDefined();
      expect(state.difficulty).toBeDefined();
    });
  });

  describe('recordReview', () => {
    it('premier succès (Good) donne une carte avec due future', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { recordReview, getCardState } = result.current;
      const prev = getCardState();
      const next = recordReview(prev, 4);
      expect(next.reps).toBeGreaterThan(0);
      expect(next.due).toBeDefined();
      expect(new Date(next.due).getTime()).toBeGreaterThan(Date.now());
      expect(next.successCount).toBe(1);
    });

    it('échec (Again) réinitialise avec due proche', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { recordReview, getCardState } = result.current;
      const prev = getCardState();
      const afterGood = recordReview(prev, 4);
      const afterAgain = recordReview(afterGood, 1);
      expect(afterAgain.failCount).toBe(1);
      expect(afterAgain.due).toBeDefined();
    });

    it('Parfait (Easy) donne un intervalle plus long que Bien (Good)', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { recordReview, getCardState } = result.current;
      const prev = getCardState();
      const good = recordReview(prev, 4);
      const easy = recordReview(prev, 5);
      const goodDue = new Date(good.due).getTime();
      const easyDue = new Date(easy.due).getTime();
      expect(easyDue).toBeGreaterThanOrEqual(goodDue);
    });
  });

  describe('getNextCard', () => {
    it('retourne une carte jamais vue', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { getNextCard } = result.current;
      const cards = [{ id: 'c1' }];
      const reviews: Record<string, CardReviewState> = {};
      const next = getNextCard(cards, reviews);
      expect(next).toEqual({ id: 'c1' });
    });

    it('retourne null si pas de cartes', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { getNextCard } = result.current;
      const next = getNextCard([], {});
      expect(next).toBeNull();
    });

    it('priorise les cartes dues', () => {
      const { result } = renderHook(() => useSpacedRepetition<CardReviewState>());
      const { getNextCard, recordReview, getCardState } = result.current;
      const cards = [{ id: 'c1' }, { id: 'c2' }];
      const prev = getCardState();
      const reviewed = recordReview(prev, 4);
      const reviews: Record<string, CardReviewState> = {
        c1: { ...reviewed, due: new Date(Date.now() - 86400000).toISOString() },
        c2: reviewed,
      };
      const next = getNextCard(cards, reviews);
      expect(next?.id).toBe('c1');
    });
  });
});
