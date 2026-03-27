/**
 * Service centralisé pour les stats de la créature
 * Gamification : streaks, défis, évolutions, sandwiches
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@creature_stats';
const STUDY_DATES_KEY = '@creature_study_dates';
const DAILY_MINUTES_KEY = '@daily_minutes_history';
const DAILY_HOURS_KEY = '@daily_hours_history';

export interface CreatureStats {
  totalStudyMinutes: number;
  correctAnswers: number;
  sandwiches: number;
  pomodoroSessions: number;
  level: number;
  createdAt: string;
  /** Dernière date d'étude (YYYY-MM-DD) */
  lastStudyDate?: string;
  /** Défi hebdo : objectif minutes */
  weeklyChallengeMinutes?: number;
  /** Défi hebdo : minutes cette semaine */
  weeklyMinutesThisWeek?: number;
  /** Défi hebdo : début de semaine (YYYY-MM-DD) */
  weekStart?: string;
  /** Défi quotidien : objectif minutes */
  dailyChallengeMinutes?: number;
  /** Défi quotidien : minutes aujourd'hui */
  dailyMinutesToday?: number;
  /** Défi quotidien : date (YYYY-MM-DD) */
  dailyChallengeDate?: string;
  /** Apparence : forme de base */
  creatureForm?: string;
  /** Accessoire débloqué */
  creatureAccessory?: string;
  /** Environnement débloqué */
  creatureEnvironment?: string;
  /** Prénom de la créature (rétention) */
  creatureName?: string;
}

const DEFAULT_STATS: CreatureStats = {
  totalStudyMinutes: 0,
  correctAnswers: 0,
  sandwiches: 0,
  pomodoroSessions: 0,
  level: 1,
  createdAt: new Date().toISOString(),
};

export async function getCreatureStats(): Promise<CreatureStats> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_STATS, ...parsed };
    }
  } catch {
    /* ignore */
  }
  return { ...DEFAULT_STATS };
}

function getWeekStart(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d);
  monday.setDate(diff);
  return monday.toISOString().slice(0, 10);
}

function normalizeChallengeTargets(stats: CreatureStats): CreatureStats {
  const daily = stats.dailyChallengeMinutes ?? 30;
  const weekly = stats.weeklyChallengeMinutes ?? 300;
  const minWeeklyFromDaily = daily * 7;
  if (weekly < minWeeklyFromDaily) {
    return { ...stats, weeklyChallengeMinutes: minWeeklyFromDaily };
  }
  const maxDailyFromWeekly = Math.max(5, Math.floor(weekly / 7));
  if (daily > maxDailyFromWeekly) {
    return { ...stats, dailyChallengeMinutes: maxDailyFromWeekly };
  }
  return stats;
}

export async function addStudyMinutes(minutes: number): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const today = new Date().toISOString().slice(0, 10);
  const weekStart = getWeekStart();

  const prevWeekStart = stats.weekStart ?? weekStart;
  const weeklyMinutes = prevWeekStart === weekStart
    ? (stats.weeklyMinutesThisWeek ?? 0) + minutes
    : minutes;

  const dailyDate = stats.dailyChallengeDate ?? today;
  const dailyMinutes = dailyDate === today
    ? (stats.dailyMinutesToday ?? 0) + minutes
    : minutes;

  const next = {
    ...stats,
    totalStudyMinutes: stats.totalStudyMinutes + minutes,
    lastStudyDate: today,
    weeklyMinutesThisWeek: weeklyMinutes,
    weekStart,
    dailyMinutesToday: dailyMinutes,
    dailyChallengeDate: today,
  };
  const normalized = normalizeChallengeTargets(next);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  await recordStudyDate(today);
  await recordDailyMinutes(today, dailyMinutes);
  const hour = new Date().getHours();
  await recordHourlyMinutes(today, hour, minutes);
  return normalized;
}

async function recordDailyMinutes(date: string, minutes: number): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_MINUTES_KEY);
    const hist: Record<string, number> = raw ? JSON.parse(raw) : {};
    hist[date] = minutes;
    const keys = Object.keys(hist).sort().reverse().slice(0, 400);
    const trimmed: Record<string, number> = {};
    keys.forEach((k) => { trimmed[k] = hist[k]; });
    await AsyncStorage.setItem(DAILY_MINUTES_KEY, JSON.stringify(trimmed));
  } catch {}
}

/** Minutes par tranche horaire (0–23) pour le graphique « jour » */
async function recordHourlyMinutes(date: string, hour: number, minutes: number): Promise<void> {
  if (minutes <= 0) return;
  try {
    const raw = await AsyncStorage.getItem(DAILY_HOURS_KEY);
    const hist: Record<string, Record<string, number>> = raw ? JSON.parse(raw) : {};
    if (!hist[date]) hist[date] = {};
    const key = String(hour);
    hist[date][key] = (hist[date][key] ?? 0) + minutes;
    const dateKeys = Object.keys(hist).sort().reverse().slice(0, 120);
    const trimmed: Record<string, Record<string, number>> = {};
    dateKeys.forEach((d) => {
      trimmed[d] = hist[d];
    });
    await AsyncStorage.setItem(DAILY_HOURS_KEY, JSON.stringify(trimmed));
  } catch {
    /* ignore */
  }
}

export type StatsPeriod = 'day' | 'week' | 'month' | 'year';

/** Données pour le graphique selon la période */
export async function getStatsByPeriod(period: StatsPeriod): Promise<{ date: string; minutes: number; label: string }[]> {
  const [raw, stats] = await Promise.all([
    AsyncStorage.getItem(DAILY_MINUTES_KEY),
    getCreatureStats(),
  ]);
  const hist: Record<string, number> = raw ? JSON.parse(raw) : {};
  const today = new Date().toISOString().slice(0, 10);
  if (stats.dailyChallengeDate === today) {
    hist[today] = stats.dailyMinutesToday ?? 0;
  }
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const result: { date: string; minutes: number; label: string }[] = [];

  if (period === 'day') {
    const hoursRaw = await AsyncStorage.getItem(DAILY_HOURS_KEY);
    const hoursHist: Record<string, Record<string, number>> = hoursRaw ? JSON.parse(hoursRaw) : {};
    const dayHours = hoursHist[today] ?? {};
    for (let h = 0; h < 24; h++) {
      const key = String(h);
      const mins = dayHours[key] ?? 0;
      result.push({ date: `${today}-${h}`, minutes: mins, label: `${h}h` });
    }
    return result;
  }

  if (period === 'week') {
    const d = new Date();
    for (let i = 6; i >= 0; i--) {
      const x = new Date(d);
      x.setDate(x.getDate() - i);
      const date = x.toISOString().slice(0, 10);
      const dayIdx = (x.getDay() + 6) % 7;
      result.push({ date, minutes: hist[date] ?? 0, label: dayNames[dayIdx] });
    }
    return result;
  }

  if (period === 'month') {
    const d = new Date();
    const weeks: { start: Date; label: string }[] = [];
    for (let i = 3; i >= 0; i--) {
      const weekEnd = new Date(d);
      weekEnd.setDate(d.getDate() - i * 7);
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekEnd.getDate() - 6);
      weeks.push({ start: weekStart, label: `S${4 - i}` });
    }
    for (const w of weeks) {
      let total = 0;
      for (let i = 0; i < 7; i++) {
        const x = new Date(w.start);
        x.setDate(w.start.getDate() + i);
        const date = x.toISOString().slice(0, 10);
        total += hist[date] ?? 0;
      }
      result.push({ date: w.start.toISOString().slice(0, 10), minutes: total, label: w.label });
    }
    return result;
  }

  if (period === 'year') {
    const d = new Date();
    for (let i = 11; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const monthStart = x.toISOString().slice(0, 10);
      const monthEnd = new Date(x.getFullYear(), x.getMonth() + 1, 0).toISOString().slice(0, 10);
      let total = 0;
      for (const [date, min] of Object.entries(hist)) {
        if (date >= monthStart && date <= monthEnd) total += min;
      }
      const labels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
      result.push({ date: monthStart, minutes: total, label: labels[x.getMonth()] });
    }
    return result;
  }

  return result;
}

/** Minutes par jour pour les 7 derniers jours (lun→dim) */
export async function getWeeklyMinutesByDay(): Promise<{ date: string; minutes: number; label: string }[]> {
  const [raw, stats] = await Promise.all([
    AsyncStorage.getItem(DAILY_MINUTES_KEY),
    getCreatureStats(),
  ]);
  const hist: Record<string, number> = raw ? JSON.parse(raw) : {};
  const today = new Date().toISOString().slice(0, 10);
  if (stats.dailyChallengeDate === today) {
    hist[today] = stats.dailyMinutesToday ?? 0;
  }
  const days: { date: string; minutes: number; label: string }[] = [];
  const d = new Date();
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  for (let i = 6; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(x.getDate() - i);
    const date = x.toISOString().slice(0, 10);
    const dayIdx = (x.getDay() + 6) % 7;
    days.push({
      date,
      minutes: hist[date] ?? 0,
      label: dayNames[dayIdx],
    });
  }
  return days;
}

async function recordStudyDate(date: string): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STUDY_DATES_KEY);
    const dates: string[] = raw ? JSON.parse(raw) : [];
    if (!dates.includes(date)) {
      dates.push(date);
      dates.sort();
      await AsyncStorage.setItem(STUDY_DATES_KEY, JSON.stringify(dates));
    }
  } catch {}
}

export async function getStudyDates(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(STUDY_DATES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Calcule la streak (jours consécutifs) */
export async function getStreak(): Promise<number> {
  const dates = await getStudyDates();
  if (dates.length === 0) return 0;
  const today = new Date().toISOString().slice(0, 10);
  let streak = 0;
  let d = new Date(today);
  const seen = new Set(dates);
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (seen.has(key)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export async function addCorrectAnswers(count: number): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = {
    ...stats,
    correctAnswers: stats.correctAnswers + count,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Incrémente les sessions Pomodoro complétées */
export async function addPomodoroSession(): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = {
    ...stats,
    pomodoroSessions: (stats.pomodoroSessions ?? 0) + 1,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Ajoute un sandwich (récompense session) */
export async function addSandwich(count = 1): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = {
    ...stats,
    sandwiches: (stats.sandwiches ?? 0) + count,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

const BONUS_XP_KEY = '@gamification_bonus_xp';
const FEED_XP = 15;

/** Nourrir la créature : dépense 1 sandwich, bonus XP. TEST: nourriture infinie. */
export async function feedCreature(): Promise<CreatureStats | null> {
  const stats = await getCreatureStats();
  // if ((stats.sandwiches ?? 0) < 1) return null; // TEST: désactivé
  const next = {
    ...stats,
    sandwiches: stats.sandwiches ?? 0, // TEST: ne consomme pas
  };
  const raw = await AsyncStorage.getItem(BONUS_XP_KEY);
  const bonus = parseInt(raw ?? '0', 10) + FEED_XP;
  await AsyncStorage.setItem(BONUS_XP_KEY, String(bonus));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Définir le prénom de la créature */
export async function setCreatureName(name: string): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = { ...stats, creatureName: name.trim() || undefined };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Définir le défi quotidien (ex. 30 min) */
export async function setDailyChallenge(targetMinutes: number): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const today = new Date().toISOString().slice(0, 10);
  const next = normalizeChallengeTargets({
    ...stats,
    dailyChallengeMinutes: targetMinutes,
    dailyMinutesToday: stats.dailyChallengeDate === today ? stats.dailyMinutesToday ?? 0 : 0,
    dailyChallengeDate: today,
  });
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Définir le défi hebdomadaire (ex. 300 min = 5h) */
export async function setWeeklyChallenge(targetMinutes: number): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = normalizeChallengeTargets({
    ...stats,
    weeklyChallengeMinutes: targetMinutes,
    weeklyMinutesThisWeek: stats.weeklyMinutesThisWeek ?? 0,
    weekStart: stats.weekStart ?? getWeekStart(),
  });
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

/** Débloquer une évolution (forme, accessoire, environnement) */
export async function unlockCreatureEvolution(
  type: 'form' | 'accessory' | 'environment',
  value: string
): Promise<CreatureStats> {
  const stats = await getCreatureStats();
  const next = { ...stats };
  if (type === 'form') next.creatureForm = value;
  if (type === 'accessory') next.creatureAccessory = value;
  if (type === 'environment') next.creatureEnvironment = value;
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export const CREATURE_FORMS = ['egg', 'chick', 'bird', 'phoenix', 'dragon'] as const;
export const CREATURE_ACCESSORIES = ['hat', 'glasses', 'scarf', 'crown', 'wings'] as const;
export const CREATURE_ENVIRONMENTS = ['grass', 'mountain', 'space', 'ocean', 'castle'] as const;
