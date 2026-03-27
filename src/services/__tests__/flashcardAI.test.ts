/**
 * Tests flashcardAI - Génération de cartes
 */
import { generateFlashcardsWithAI } from '../flashcardAI';

jest.useFakeTimers();

describe('flashcardAI', () => {
  it('génère des cartes pour un sujet médecine', async () => {
    const promise = generateFlashcardsWithAI('médecine');
    jest.advanceTimersByTime(2000);
    const cards = await promise;
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(5);
    cards.forEach((c) => {
      expect(c.id).toBeTruthy();
      expect(c.front).toBeTruthy();
      expect(c.back).toBeTruthy();
    });
  });

  it('génère des cartes pour un sujet biochimie', async () => {
    const promise = generateFlashcardsWithAI('biochimie');
    jest.advanceTimersByTime(2500);
    const cards = await promise;
    expect(cards.length).toBeGreaterThan(0);
    expect(cards[0].front).toContain('acide');
  });

  it('génère des cartes pour un sujet inconnu (default)', async () => {
    const promise = generateFlashcardsWithAI('sujet random xyz');
    jest.advanceTimersByTime(2000);
    const cards = await promise;
    expect(cards.length).toBeGreaterThan(0);
    expect(cards[0].front).toContain('sujet random xyz');
  });
});
