/**
 * Gamification – XP, niveaux, badges, thèmes/avatars débloquables
 * XP dérivé des stats créature + bonus stockés
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCreatureStats, getStreak } from '../services/creatureStats';

const BONUS_XP_KEY = '@gamification_bonus_xp';
const BADGES_KEY = '@gamification_badges';
const UNLOCKED_THEMES_KEY = '@gamification_themes';
const UNLOCKED_AVATARS_KEY = '@gamification_avatars';
const SELECTED_EVOLUTIONARY_LINE_KEY = '@gamification_selected_evolutionary_line';

export interface Badge {
  id: string;
  label: string;
  icon: string;
  xpRequired: number;
  unlockedAt?: string;
}

/** Badges liés au temps passé sur l'app, Pomodoro, séries et défis */
export const BADGES: Badge[] = [
  { id: 'first_session', label: 'Première session', icon: '🎯', xpRequired: 10 },
  { id: '15_min', label: '15 min de révision', icon: '⏱️', xpRequired: 30 },
  { id: '1h', label: '1h sur l\'app', icon: '📖', xpRequired: 120 },
  { id: '5h', label: '5h de révision', icon: '📚', xpRequired: 600 },
  { id: '10h', label: '10h total', icon: '🏆', xpRequired: 1200 },
  { id: 'pomodoro_1', label: '1er Pomodoro', icon: '🍅', xpRequired: 50 },
  { id: 'pomodoro_5', label: '5 Pomodoro', icon: '🍅', xpRequired: 200 },
  { id: 'pomodoro_10', label: '10 Pomodoro', icon: '🍅', xpRequired: 400 },
  { id: 'streak_3', label: '3 jours d\'affilée', icon: '🔥', xpRequired: 80 },
  { id: 'streak_7', label: '7 jours d\'affilée', icon: '🔥', xpRequired: 150 },
  { id: 'week_challenge', label: 'Défi hebdo réussi', icon: '⚔️', xpRequired: 400 },
  { id: 'early_bird', label: 'Lève-tôt', icon: '🌅', xpRequired: 100 },
  { id: 'night_owl', label: 'Oiseau de nuit', icon: '🦉', xpRequired: 150 },
  { id: 'flashcard_master', label: 'Maître des flashcards', icon: '🃏', xpRequired: 500 },
  { id: 'quiz_ace', label: 'As du quiz', icon: '✨', xpRequired: 350 },
  { id: 'anatomy_explorer', label: 'Explorateur anatomique', icon: '🦴', xpRequired: 250 },
  { id: 'bio_chemist', label: 'Biochimiste en herbe', icon: '🧪', xpRequired: 400 },
  { id: 'streak_14', label: '2 semaines de folie', icon: '💪', xpRequired: 300 },
  { id: 'streak_30', label: 'Mois parfait', icon: '👑', xpRequired: 600 },
  { id: 'marathon', label: 'Marathonien (2h d\'un coup)', icon: '🏃', xpRequired: 450 },
  { id: 'consistency', label: 'Régularité (5j/sem)', icon: '📊', xpRequired: 350 },
  { id: 'first_100', label: '100 cartes révisées', icon: '💯', xpRequired: 280 },
  { id: 'first_500', label: '500 cartes maîtrisées', icon: '🌟', xpRequired: 800 },
  { id: 'pomodoro_25', label: '25 Pomodoro', icon: '🍅', xpRequired: 900 },
  { id: 'all_nighter', label: 'Nuit blanche révision', icon: '🌙', xpRequired: 550 },
  { id: 'weekend_warrior', label: 'Guerrier du week-end', icon: '⚔️', xpRequired: 200 },
  { id: 'speed_learner', label: 'Apprenant éclair', icon: '⚡', xpRequired: 380 },
  { id: 'perfectionist', label: 'Perfectionniste (90%+ taux)', icon: '🎖️', xpRequired: 700 },
  { id: 'legend', label: 'Légende (50h total)', icon: '🏅', xpRequired: 3000 },
];

export const UNLOCKABLE_THEMES = [
  { id: 'midnight', label: 'Minuit', xpRequired: 200, colors: { primary: '#7C3AED' }, icon: '🌙' },
  { id: 'ocean', label: 'Océan', xpRequired: 400, colors: { primary: '#0EA5E9' }, icon: '🌊' },
  { id: 'forest', label: 'Forêt', xpRequired: 600, colors: { primary: '#059669' }, icon: '🌲' },
  { id: 'sunset', label: 'Coucher de soleil', xpRequired: 800, colors: { primary: '#EA580C' }, icon: '🌅' },
  { id: 'space', label: 'Espace', xpRequired: 1000, colors: { primary: '#6366F1' }, icon: '🚀' },
];

export const UNLOCKABLE_AVATARS = [
  { id: '🦊', label: 'Renard', xpRequired: 150 },
  { id: '🦉', label: 'Hibou', xpRequired: 300 },
  { id: '🐉', label: 'Dragon', xpRequired: 500 },
  { id: '🦋', label: 'Papillon', xpRequired: 700 },
  { id: '🦄', label: 'Licorne', xpRequired: 1000 },
];

/** Lignes d'avatars évolutifs – MODE TEST : toutes débloquées (xpRequired: 0) */
export interface EvolutionaryLine {
  id: string;
  label: string;
  stages: { emoji: string; label: string }[];
  xpRequired: number;
}

export const EVOLUTIONARY_AVATAR_LINES: EvolutionaryLine[] = [
  {
    id: 'poussin',
    label: 'Poussin',
    xpRequired: 0,
    stages: [
      { emoji: '🥚', label: 'Œuf' },
      { emoji: '🐣', label: 'Poussin' },
      { emoji: '🐔', label: 'Poule' },
      { emoji: '🦅', label: 'Aigle' },
      { emoji: '🐉', label: 'Dragon' },
      { emoji: '👮', label: 'Policier' },
      { emoji: '⭐', label: 'Étoile' },
      { emoji: '💥', label: 'Explosion' },
    ],
  },
  {
    id: 'feu',
    label: 'Feu',
    xpRequired: 0,
    stages: [
      { emoji: '🔥', label: 'Étincelle naissante' },
      { emoji: '🕯️', label: 'Petite flamme' },
      { emoji: '🗼', label: 'Brasier intense' },
      { emoji: '🌋', label: 'Éruption volcanique' },
      { emoji: '☀️', label: 'Soleil flamboyant' },
    ],
  },
  {
    id: 'plante',
    label: 'Plante',
    xpRequired: 0,
    stages: [
      { emoji: '🌱', label: 'Graine' },
      { emoji: '🥬', label: 'Jeune pousse' },
      { emoji: '🌿', label: 'Buisson' },
      { emoji: '🌳', label: 'Arbre mature' },
      { emoji: '🌲', label: 'Forêt ancienne' },
    ],
  },
  {
    id: 'mecanique',
    label: 'Mécanique',
    xpRequired: 0,
    stages: [
      { emoji: '⚙️', label: 'Composant' },
      { emoji: '🔩', label: 'Mécanisme' },
      { emoji: '🤖', label: 'Robot basique' },
      { emoji: '🚀', label: 'Cyborg avancé' },
      { emoji: '🛸', label: 'IA suprême' },
    ],
  },
  {
    id: 'glace',
    label: 'Glace',
    xpRequired: 0,
    stages: [
      { emoji: '❄️', label: 'Flocon' },
      { emoji: '🧊', label: 'Glaçon' },
      { emoji: '🏔️', label: 'Montagne gelée' },
      { emoji: '🌨️', label: 'Tempête neigeuse' },
      { emoji: '🥶', label: 'Dieu des glaces' },
    ],
  },
  {
    id: 'eau',
    label: 'Eau',
    xpRequired: 0,
    stages: [
      { emoji: '💧', label: 'Goutte' },
      { emoji: '🫧', label: 'Bulle' },
      { emoji: '🐟', label: 'Poisson' },
      { emoji: '🐬', label: 'Dauphin' },
      { emoji: '🐳', label: 'Cétacé géant' },
    ],
  },
];

/** Avatars évolutifs premium (payants) - testables en mode démo */
export const PREMIUM_AVATAR_LINES: EvolutionaryLine[] = [
  {
    id: 'phoenix',
    label: 'Phénix',
    xpRequired: 0,
    stages: [
      { emoji: '🪶', label: 'Plume' },
      { emoji: '🔥', label: 'Flamme naissante' },
      { emoji: '🦅', label: 'Phénix jeune' },
      { emoji: '🐲', label: 'Phénix majestueux' },
      { emoji: '✨', label: 'Renaissance' },
    ],
  },
  {
    id: 'cosmos',
    label: 'Cosmos',
    xpRequired: 0,
    stages: [
      { emoji: '🌑', label: 'Nébuleuse' },
      { emoji: '⭐', label: 'Étoile' },
      { emoji: '🌌', label: 'Galaxie' },
      { emoji: '🪐', label: 'Planète' },
      { emoji: '👽', label: 'Entité cosmique' },
    ],
  },
  {
    id: 'cristal',
    label: 'Cristal',
    xpRequired: 0,
    stages: [
      { emoji: '💎', label: 'Éclat' },
      { emoji: '🔮', label: 'Cristal' },
      { emoji: '✨', label: 'Prisme' },
      { emoji: '👑', label: 'Couronne' },
      { emoji: '🌟', label: 'Lumière pure' },
    ],
  },
];

const XP_PER_LEVEL = 100;
const LEVEL_CAP = 99;

async function computeXpFromStats(stats: Awaited<ReturnType<typeof getCreatureStats>>): Promise<number> {
  const study = (stats.totalStudyMinutes ?? 0) * 2;
  const correct = (stats.correctAnswers ?? 0) * 1;
  const pomodoro = (stats.pomodoroSessions ?? 0) * 15;
  const sandwich = (stats.sandwiches ?? 0) * 5;
  const weeklyDone = (stats.weeklyMinutesThisWeek ?? 0) >= (stats.weeklyChallengeMinutes ?? 300) ? 50 : 0;
  const streak = await getStreak();
  const streakBonus = streak >= 7 ? 150 : 0;
  return study + correct + pomodoro + sandwich + weeklyDone + streakBonus;
}

interface GamificationState {
  xp: number;
  level: number;
  totalXp: number;
  unlockedBadges: string[];
  unlockedThemes: string[];
  unlockedAvatars: string[];
  selectedAvatar?: string;
  selectedEvolutionaryLine?: string;
}

interface GamificationContextType extends GamificationState {
  addXp: (amount: number) => Promise<void>;
  getUnlockedBadges: () => Badge[];
  getLockedBadges: () => Badge[];
  isThemeUnlocked: (id: string) => boolean;
  isAvatarUnlocked: (id: string) => boolean;
  selectAvatar: (id: string) => Promise<void>;
  selectEvolutionaryLine: (lineId: string) => Promise<void>;
  clearEvolutionaryLine: () => Promise<void>;
  isPremiumLine: (lineId: string) => boolean;
  refreshFromStats: () => Promise<void>;
  /** TEST: Réinitialise tout l'XP (bonus + stats créature) */
  resetXpForTest: () => Promise<void>;
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GamificationState>({
    xp: 0,
    level: 1,
    totalXp: 0,
    unlockedBadges: [],
    unlockedThemes: [],
    unlockedAvatars: [],
  });

  const load = useCallback(async () => {
    try {
      const [stats, bonusRaw, badgesRaw, themesRaw, avatarsRaw, avatarRaw, evolutionaryAvatarRaw] = await Promise.all([
        getCreatureStats(),
        AsyncStorage.getItem(BONUS_XP_KEY),
        AsyncStorage.getItem(BADGES_KEY),
        AsyncStorage.getItem(UNLOCKED_THEMES_KEY),
        AsyncStorage.getItem(UNLOCKED_AVATARS_KEY),
        AsyncStorage.getItem('@gamification_selected_avatar'),
        AsyncStorage.getItem(SELECTED_EVOLUTIONARY_LINE_KEY),
      ]);
      const bonusXp = parseInt(bonusRaw ?? '0', 10);
      const statsXp = await computeXpFromStats(stats);
      const totalXp = statsXp + bonusXp;
      const level = Math.min(LEVEL_CAP, Math.floor(totalXp / XP_PER_LEVEL) + 1);
      const xpInLevel = totalXp % XP_PER_LEVEL;
      const unlockedBadges: string[] = badgesRaw ? JSON.parse(badgesRaw) : [];
      for (const b of BADGES) {
        if (totalXp >= b.xpRequired && !unlockedBadges.includes(b.id)) unlockedBadges.push(b.id);
      }
      if (unlockedBadges.length > (badgesRaw ? JSON.parse(badgesRaw).length : 0)) {
        await AsyncStorage.setItem(BADGES_KEY, JSON.stringify(unlockedBadges));
      }
      let unlockedThemes: string[] = themesRaw ? JSON.parse(themesRaw) : [];
      for (const th of UNLOCKABLE_THEMES) {
        if (totalXp >= th.xpRequired && !unlockedThemes.includes(th.id)) {
          unlockedThemes = [...unlockedThemes, th.id];
          await AsyncStorage.setItem(UNLOCKED_THEMES_KEY, JSON.stringify(unlockedThemes));
        }
      }
      let unlockedAvatars: string[] = avatarsRaw ? JSON.parse(avatarsRaw) : [];
      for (const av of UNLOCKABLE_AVATARS) {
        if (totalXp >= av.xpRequired && !unlockedAvatars.includes(av.id)) {
          unlockedAvatars = [...unlockedAvatars, av.id];
          await AsyncStorage.setItem(UNLOCKED_AVATARS_KEY, JSON.stringify(unlockedAvatars));
        }
      }
      setState({
        xp: xpInLevel,
        level,
        totalXp,
        unlockedBadges,
        unlockedThemes,
        unlockedAvatars,
        selectedAvatar: avatarRaw ?? undefined,
        selectedEvolutionaryLine: evolutionaryAvatarRaw ?? undefined,
      });
    } catch {}
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshFromStats = useCallback(async () => {
    await load();
  }, [load]);

  const addXp = useCallback(
    async (amount: number) => {
      const bonusRaw = await AsyncStorage.getItem(BONUS_XP_KEY);
      const bonus = parseInt(bonusRaw ?? '0', 10) + amount;
      await AsyncStorage.setItem(BONUS_XP_KEY, String(bonus));
      await load();
    },
    [load]
  );

  const getUnlockedBadges = useCallback(() => {
    return BADGES.filter((b) => state.unlockedBadges.includes(b.id));
  }, [state.unlockedBadges]);

  const getLockedBadges = useCallback(() => {
    return BADGES.filter((b) => !state.unlockedBadges.includes(b.id));
  }, [state.unlockedBadges]);

  const isThemeUnlocked = useCallback(
    (id: string) => state.unlockedThemes.includes(id),
    [state.unlockedThemes]
  );

  const isAvatarUnlocked = useCallback(
    (id: string) => state.unlockedAvatars.includes(id),
    [state.unlockedAvatars]
  );

  const selectAvatar = useCallback(async (id: string) => {
    if (!UNLOCKABLE_AVATARS.some((a) => a.id === id)) return;
    await AsyncStorage.setItem('@gamification_selected_avatar', id);
    setState((s) => ({ ...s, selectedAvatar: id }));
  }, []);

  /** TEST: Réinitialise XP à 0 (préserve la lignée sélectionnée) — à retirer plus tard */
  const resetXpForAvatarTest = useCallback(async () => {
    await AsyncStorage.multiRemove([
      BONUS_XP_KEY,
      BADGES_KEY,
      '@creature_stats',
      '@creature_study_dates',
    ]);
    await load();
  }, [load]);

  const selectEvolutionaryLine = useCallback(
    async (lineId: string) => {
      const allLines = [...EVOLUTIONARY_AVATAR_LINES, ...PREMIUM_AVATAR_LINES];
      if (!allLines.some((l) => l.id === lineId)) return;
      await AsyncStorage.setItem(SELECTED_EVOLUTIONARY_LINE_KEY, lineId);
      setState((s) => ({ ...s, selectedEvolutionaryLine: lineId }));
      await resetXpForAvatarTest(); // TEST: reset XP à chaque changement d'avatar
    },
    [resetXpForAvatarTest]
  );

  const clearEvolutionaryLine = useCallback(async () => {
    await AsyncStorage.removeItem(SELECTED_EVOLUTIONARY_LINE_KEY);
    setState((s) => ({ ...s, selectedEvolutionaryLine: undefined }));
    await resetXpForAvatarTest();
  }, [resetXpForAvatarTest]);

  const isPremiumLine = useCallback((lineId: string) => PREMIUM_AVATAR_LINES.some((l) => l.id === lineId), []);

  const resetXpForTest = useCallback(async () => {
    await AsyncStorage.multiRemove([
      BONUS_XP_KEY,
      BADGES_KEY,
      UNLOCKED_THEMES_KEY,
      UNLOCKED_AVATARS_KEY,
      SELECTED_EVOLUTIONARY_LINE_KEY,
      '@creature_stats',
      '@creature_study_dates',
      '@anatomy_discovered',
    ]);
    await load();
  }, [load]);

  return (
    <GamificationContext.Provider
      value={{
        ...state,
        addXp,
        getUnlockedBadges,
        getLockedBadges,
        isThemeUnlocked,
        isAvatarUnlocked,
        selectAvatar,
        selectEvolutionaryLine,
        clearEvolutionaryLine,
        isPremiumLine,
        refreshFromStats,
        resetXpForTest,
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
}

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx) throw new Error('useGamification must be used within GamificationProvider');
  return ctx;
}
