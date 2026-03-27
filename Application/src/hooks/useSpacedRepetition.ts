/**
 * Algorithme FSRS (Free Spaced Repetition Scheduler)
 * Meilleur que SM-2 : réduction 20-30% du temps de révision, rétention optimisée
 * Basé sur le modèle DSR (Difficulty, Stability, Retrievability)
 *
 * Référence: open-spaced-repetition/ts-fsrs, MaiMemo
 */
import { fsrs, generatorParameters, createEmptyCard, Rating, type Card, type Grade } from 'ts-fsrs';
import { useSRSConfigOptional } from '../contexts/SRSConfigContext';

/** État de révision compatible stockage (dates en ISO) */
export interface CardReviewState {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
  /** Compatibilité stats */
  successCount?: number;
  failCount?: number;
  /** Dernière note (1=Again, 2=Hard, 3=Good, 4=Easy) pour affichage maîtrise */
  lastRating?: number;
}

/** Qualité 1-4 → Rating FSRS (Again=1, Hard=2, Good=3, Easy=4) */
function qualityToRating(quality: number): Rating {
  if (quality <= 1) return Rating.Again;
  if (quality <= 2) return Rating.Hard;
  if (quality <= 3) return Rating.Good;
  return Rating.Easy;
}

/** Formate l'intervalle pour affichage (jours ou fraction pour minutes/heures) */
export function formatInterval(days: number): string {
  if (days <= 0) return '1 min';
  const minutes = days * 24 * 60;
  if (minutes < 60) return `${Math.round(minutes)} min`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h`;
  if (days === 1) return '1 j';
  if (days < 7) return `${Math.round(days)} j`;
  if (days < 30) return `${Math.round(days / 7)} sem`;
  return `${Math.round(days / 30)} mois`;
}

function toFSRSCard(s: CardReviewState): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsed_days,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  };
}

function fromFSRSCard(c: Card): CardReviewState {
  return {
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review?.toISOString(),
  };
}

export function isEmptyState(s: CardReviewState): boolean {
  return !s.due || (s.reps === 0 && s.state === 0);
}

export function isFSRSFormat(s: unknown): s is CardReviewState {
  return typeof s === 'object' && s != null && 'due' in s && typeof (s as any).due === 'string';
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true }));

/** État initial (carte jamais vue) */
export function getInitialCardState(): CardReviewState {
  const now = new Date();
  const empty = createEmptyCard(now);
  return fromFSRSCard(empty);
}

/** Interface pour une carte avec id */
export interface CardWithId {
  id: string;
}

/**
 * Hook FSRS - répétition espacée optimale
 * - getNextCard : priorité cartes dues > jamais vues
 * - recordReview : enregistre et retourne le nouvel état
 */
export function useSpacedRepetition<T extends CardReviewState = CardReviewState>() {
  const srsContext = useSRSConfigOptional();
  const srsConfig = srsContext?.config ?? { easyInterval: 2 };
  const getCardState = (): T => getInitialCardState() as T;

  const getNextCard = <C extends CardWithId>(
    cards: C[],
    reviews: Record<string, T>
  ): C | null => {
    const now = new Date();
    const due: C[] = [];
    const neverSeen: C[] = [];
    for (const card of cards) {
      const state = reviews[card.id];
      if (!state || !isFSRSFormat(state) || isEmptyState(state)) {
        neverSeen.push(card);
      } else {
        const dueDate = new Date(state.due);
        if (dueDate <= now) due.push(card);
      }
    }
    const pool = due.length > 0 ? due : neverSeen.length > 0 ? neverSeen : [];
    return pool[Math.floor(Math.random() * pool.length)] ?? null;
  };

  const recordReview = (previousState: T, quality: number): T => {
    const rating = qualityToRating(quality);
    const now = new Date();
    const card = !isFSRSFormat(previousState) || isEmptyState(previousState)
      ? createEmptyCard(now)
      : toFSRSCard(previousState);
    const recordLog = scheduler.repeat(card, now);
    const { card: nextCard } = recordLog[rating as Grade];
    const next = fromFSRSCard(nextCard) as T;
    next.successCount = (previousState.successCount ?? 0) + (quality >= 3 ? 1 : 0);
    next.failCount = (previousState.failCount ?? 0) + (quality < 3 ? 1 : 0);
    next.lastRating = quality;
    if (rating === Rating.Easy && srsConfig?.easyInterval != null) {
      const due = new Date(now);
      due.setDate(due.getDate() + srsConfig.easyInterval);
      next.due = due.toISOString();
      next.scheduled_days = srsConfig.easyInterval;
    }
    return next;
  };

  /** Prévisualise les intervalles (en jours, fraction pour minutes/heures) pour chaque option */
  const getPreviewIntervals = (state: T): { again: number; hard: number; good: number; easy: number } => {
    try {
      const now = new Date();
      const isNewCard = !isFSRSFormat(state) || isEmptyState(state);
      const card = isNewCard ? createEmptyCard(now) : toFSRSCard(state);
      const recordLog = scheduler.repeat(card, now);
      const toDays = (rating: Rating): number => {
        if (rating === Rating.Easy && srsConfig?.easyInterval != null) {
          return srsConfig.easyInterval;
        }
        const item = recordLog[rating as Grade];
        const scheduledDays = item.log.scheduled_days;
        if (scheduledDays > 0) return scheduledDays;
        const intervalMs = item.card.due.getTime() - now.getTime();
        const intervalMinutes = Math.max(0, intervalMs / (1000 * 60));
        return intervalMinutes / 1440;
      };
      return {
        again: toDays(Rating.Again),
        hard: toDays(Rating.Hard),
        good: toDays(Rating.Good),
        easy: toDays(Rating.Easy),
      };
    } catch {
      return { again: 0, hard: 1, good: 3, easy: srsConfig?.easyInterval ?? 2 };
    }
  };

  const getCardStats = (reviews: Record<string, T>) => {
    const entries = Object.entries(reviews);
    const total = entries.length;
    const withReview = entries.filter(([, s]) => isFSRSFormat(s) && !isEmptyState(s)).length;
    const totalSuccess = entries.reduce((s, [, st]) => s + (st.successCount ?? 0), 0);
    const totalFail = entries.reduce((s, [, st]) => s + (st.failCount ?? 0), 0);
    const totalReviews = totalSuccess + totalFail;
    const successRate = totalReviews > 0 ? Math.round((totalSuccess / totalReviews) * 100) : 0;
    return { total, withReview, totalSuccess, totalFail, totalReviews, successRate };
  };

  return {
    getNextCard,
    recordReview,
    getCardState,
    getCardStats,
    getPreviewIntervals,
    saveCardState: () => {},
  };
}

/** @deprecated Utiliser getInitialCardState */
export function calculateNextReview(): never {
  throw new Error('FSRS: use recordReview instead');
}
