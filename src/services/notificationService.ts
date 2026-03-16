/**
 * Notifications push - rappels cartes, série, défi quotidien
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getCardsDueCount } from './flashcardStats';
import { getStreak, getCreatureStats, getStudyDates } from './creatureStats';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const REMINDERS_CHANNEL = 'flashcard-reminders';

async function ensureChannels() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDERS_CHANNEL, {
      name: 'Rappels révision',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}


/** Demande la permission et planifie les notifications quotidiennes */
export async function setupNotifications(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let final = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    final = status;
  }
  if (final !== 'granted') return false;
  await ensureChannels();
  await scheduleDailyReminders();
  return true;
}

/** Planifie les rappels quotidiens (9h et 18h) */
async function scheduleDailyReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const [cardsMsg, streakMsg, dailyMsg] = await Promise.all([
    buildCardsMessage(),
    buildStreakMessage(),
    buildDailyMessage(),
  ]);

  const trigger9 = { hour: 9, minute: 0, repeats: true };
  const trigger18 = { hour: 18, minute: 0, repeats: true };

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📚 Révision',
      body: cardsMsg,
      channelId: REMINDERS_CHANNEL,
    },
    trigger: trigger9,
  });

  const body18 = [cardsMsg, streakMsg, dailyMsg].filter(Boolean).join(' • ');
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📚 Rétention',
      body: body18 || 'Révise pour progresser !',
      channelId: REMINDERS_CHANNEL,
    },
    trigger: trigger18,
  });
}

async function buildCardsMessage(): Promise<string> {
  const count = await getCardsDueCount();
  if (count > 0) return `Tu as ${count} carte${count > 1 ? 's' : ''} à réviser aujourd'hui`;
  return 'Pas de cartes dues — bonne révision !';
}

async function buildStreakMessage(): Promise<string> {
  const streak = await getStreak();
  const dates = await getStudyDates();
  const today = new Date().toISOString().slice(0, 10);
  const studiedToday = dates.includes(today);
  if (studiedToday) return `Série ${streak}j ✓`;
  if (streak > 0) return `Série ${streak}j en jeu !`;
  return '';
}

async function buildDailyMessage(): Promise<string> {
  const stats = await getCreatureStats();
  const target = stats.dailyChallengeMinutes ?? 30;
  const current = stats.dailyMinutesToday ?? 0;
  const today = new Date().toISOString().slice(0, 10);
  if (stats.dailyChallengeDate !== today) return `Objectif : ${target} min`;
  if (current >= target) return 'Défi ✓';
  const remaining = target - current;
  return `Plus que ${remaining} min`;
}

/** Rafraîchit les notifications (après révision, changement défi) */
export async function refreshNotificationContent() {
  await scheduleDailyReminders();
}
