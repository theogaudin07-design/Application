/**
 * Tests FSRS - Répétition espacée
 */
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
    const { recordReview, getCardState } = useSpacedRepetition<CardReviewState>();

    it('premier succès (Good) donne une carte avec due future', () => {
      const prev = getCardState();
      const next = recordReview(prev, 4); // Bien = Good
      expect(next.reps).toBeGreaterThan(0);
      expect(next.due).toBeDefined();
      expect(new Date(next.due).getTime()).toBeGreaterThan(Date.now());
      expect(next.successCount).toBe(1);
    });

    it('échec (Again) réinitialise avec due proche', () => {
      const prev = getCardState();
      const afterGood = recordReview(prev, 4);
      const afterAgain = recordReview(afterGood, 1); // Non = Again
      expect(afterAgain.failCount).toBe(1);
      expect(afterAgain.due).toBeDefined();
    });

    it('Parfait (Easy) donne un intervalle plus long que Bien (Good)', () => {
      const prev = getCardState();
      const good = recordReview(prev, 4);
      const easy = recordReview(prev, 5);
      const goodDue = new Date(good.due).getTime();
      const easyDue = new Date(easy.due).getTime();
      expect(easyDue).toBeGreaterThanOrEqual(goodDue);
    });
  });

  describe('getNextCard', () => {
    const { getNextCard, recordReview, getCardState } = useSpacedRepetition<CardReviewState>();

    it('retourne une carte jamais vue', () => {
      const cards = [{ id: 'c1' }];
      const reviews: Record<string, CardReviewState> = {};
      const next = getNextCard(cards, reviews);
      expect(next).toEqual({ id: 'c1' });
    });

    it('retourne null si pas de cartes', () => {
      const next = getNextCard([], {});
      expect(next).toBeNull();
    });

    it('priorise les cartes dues', () => {
      const cards = [{ id: 'c1' }, { id: 'c2' }];
      const prev = getCardState();
      const reviewed = recordReview(prev, 4);
      const reviews: Record<string, CardReviewState> = {
        c1: { ...reviewed, due: new Date(Date.now() - 86400000).toISOString() }, // due hier
        c2: reviewed, // due dans le futur
      };
      const next = getNextCard(cards, reviews);
      expect(next?.id).toBe('c1');
    });
  });
});
