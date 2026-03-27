/**
 * Statistiques avancées - Vue premium des performances
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { getCreatureStats, getStreak } from '../services/creatureStats';
import { getCardsDueCount, getCardsReviewedCount } from '../services/flashcardStats';
import { WeeklyStatsChart } from '../components/WeeklyStatsChart';
import { useGamification } from '../contexts/GamificationContext';
import { typography } from '../theme/typography';
import { shadows } from '../theme/designTokens';

interface StatsData {
  totalMinutes: number;
  correctAnswers: number;
  pomodoroSessions: number;
  streak: number;
  cardsDue: number;
  cardsReviewed: number;
  dailyMinutes: number;
  weeklyMinutes: number;
}

export function StatsScreen() {
  const { theme } = useTheme();
  const { totalXp, level } = useGamification();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    const [creature, streak, due, reviewed] = await Promise.all([
      getCreatureStats(),
      getStreak(),
      getCardsDueCount(),
      getCardsReviewedCount(),
    ]);
    setStats({
      totalMinutes: creature.totalStudyMinutes ?? 0,
      correctAnswers: creature.correctAnswers ?? 0,
      pomodoroSessions: creature.pomodoroSessions ?? 0,
      streak,
      cardsDue: due,
      cardsReviewed: reviewed,
      dailyMinutes: creature.dailyMinutesToday ?? 0,
      weeklyMinutes: creature.weeklyMinutesThisWeek ?? 0,
    });
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, [loadStats]);

  const styles = createStyles(theme);
  if (!stats) return null;

  const statCards = [
    { label: 'Temps total', value: `${stats.totalMinutes} min`, icon: '⏱️', color: theme.colors.primary },
    { label: 'Bonnes réponses', value: String(stats.correctAnswers), icon: '✓', color: theme.colors.success },
    { label: 'Série', value: `${stats.streak} j`, icon: '🔥', color: theme.colors.accent },
    { label: 'Cartes révisées', value: String(stats.cardsReviewed), icon: '📚', color: '#8B5CF6' },
    { label: 'Cartes à réviser', value: String(stats.cardsDue), icon: '📋', color: theme.colors.secondary },
    { label: 'Pomodoro', value: String(stats.pomodoroSessions), icon: '🍅', color: theme.colors.error },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Statistiques</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {totalXp} XP • Niveau {level}
          </Text>
        </View>

        <View style={styles.grid}>
          {statCards.map((card) => (
            <View key={card.label} style={styles.statCardWrap}>
              <View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.colors.surface, borderLeftColor: card.color, ...shadows.sm },
                ]}
              >
                <Text style={styles.statIcon}>{card.icon}</Text>
                <Text style={[styles.statValue, { color: theme.colors.text }]}>{card.value}</Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{card.label}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Révisions dans le temps</Text>
        <View style={[styles.chartCard, { backgroundColor: theme.colors.surface, ...shadows.sm }]}>
          <WeeklyStatsChart />
        </View>

        <View style={[styles.todayCard, { backgroundColor: theme.colors.primary + '12', borderRadius: 16, padding: 20 }]}>
          <Text style={[styles.todayLabel, { color: theme.colors.textSecondary }]}>Aujourd'hui</Text>
          <Text style={[styles.todayValue, { color: theme.colors.primary }]}>{stats.dailyMinutes} min</Text>
          <Text style={[styles.weekLabel, { color: theme.colors.textSecondary }]}>Cette semaine</Text>
          <Text style={[styles.weekValue, { color: theme.colors.text }]}>{stats.weeklyMinutes} min</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; medium: string; semiBold: string; bold: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 20, paddingBottom: 40 },
    header: { marginBottom: 24 },
    title: { fontSize: 26, fontFamily: typography.fontFamily.bold },
    subtitle: { fontSize: 14, fontFamily: f?.regular, marginTop: 4 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 28, marginHorizontal: -6 },
    statCardWrap: { width: '50%', padding: 6 },
    statCard: {
      padding: 14,
      borderRadius: 14,
      borderLeftWidth: 4,
    },
    statIcon: { fontSize: 22, marginBottom: 6 },
    statValue: { fontSize: 22, fontFamily: typography.fontFamily.bold },
    statLabel: { fontSize: 12, fontFamily: f?.regular, marginTop: 2 },
    sectionTitle: { fontSize: 18, fontFamily: typography.fontFamily.semiBold, marginBottom: 12 },
    chartCard: { borderRadius: 16, padding: 16, marginBottom: 20 },
    todayCard: { marginBottom: 24 },
    todayLabel: { fontSize: 12, fontFamily: f?.medium },
    todayValue: { fontSize: 28, fontFamily: typography.fontFamily.bold, marginTop: 4 },
    weekLabel: { fontSize: 12, fontFamily: f?.medium, marginTop: 12 },
    weekValue: { fontSize: 18, fontFamily: typography.fontFamily.semiBold, marginTop: 4 },
  });
}
