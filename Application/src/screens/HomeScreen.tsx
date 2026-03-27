/**
 * Accueil - Dashboard rétention : cartes dues, série, défi quotidien
 */
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { AppText, AppTextSecondary } from '../components/AppText';
import { shadows } from '../theme/designTokens';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCardsDueCount } from '../services/flashcardStats';
import { getCreatureStats, getStreak, getStudyDates } from '../services/creatureStats';
import { useCelebration } from '../contexts/CelebrationContext';

const CREATURE_KEY = '@creature_stats';

const LEVEL_EMOJI = ['🥚', '🐣', '🐥', '🐤', '🦅', '🦜', '🐉', '🌟'];
const LEVEL_THRESHOLDS = [0, 30, 60, 120, 200, 300, 450, 600];

interface QuickAction {
  id: string;
  tab: string;
  icon: string;
  label: string;
  desc: string;
  color: string;
}



export function HomeScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { session } = useAuth();
  const navigation = useNavigation();
  const styles = createStyles(theme);

  const [studyMinutes, setStudyMinutes] = useState(0);
  const [creatureLevel, setCreatureLevel] = useState(0);
  const [cardsReviewed, setCardsReviewed] = useState(0);
  const [cardsDue, setCardsDue] = useState(0);
  const [streak, setStreak] = useState(0);
  const [studiedToday, setStudiedToday] = useState(false);
  const [dailyCurrent, setDailyCurrent] = useState(0);
  const [dailyTarget, setDailyTarget] = useState(30);
  const [creatureHungry, setCreatureHungry] = useState(false);
  const [streakPulse] = useState(() => new Animated.Value(1));
  const dailyCelebratedRef = React.useRef(false);
  const { showCelebration } = useCelebration();

  const loadData = useCallback(async () => {
    const [creatureRaw, reviewsRaw, due, str, dates, stats] = await Promise.all([
      AsyncStorage.getItem(CREATURE_KEY),
      AsyncStorage.getItem('@flashcard_reviews'),
      getCardsDueCount(),
      getStreak(),
      getStudyDates(),
      getCreatureStats(),
    ]);
    if (creatureRaw) {
      try {
        const s = JSON.parse(creatureRaw);
        setStudyMinutes(s.totalStudyMinutes ?? 0);
        const idx = LEVEL_THRESHOLDS.findIndex((t) => (s.totalStudyMinutes ?? 0) < t);
        setCreatureLevel(idx >= 0 ? idx : LEVEL_THRESHOLDS.length - 1);
      } catch {}
    }
    if (reviewsRaw) {
      try {
        const r = JSON.parse(reviewsRaw);
        setCardsReviewed(Object.keys(r).length);
      } catch {}
    }
    setCardsDue(due);
    setStreak(str);
    const today = new Date().toISOString().slice(0, 10);
    setStudiedToday(dates.includes(today));
    setDailyCurrent(stats.dailyMinutesToday ?? 0);
    setDailyTarget(stats.dailyChallengeMinutes ?? 30);
    const lastStudy = stats.lastStudyDate;
    if (!lastStudy) {
      setCreatureHungry(true);
    } else {
      const last = new Date(lastStudy);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      setCreatureHungry(diffDays >= 2 && lastStudy !== today);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));
  useEffect(() => { loadData(); }, [loadData]);

  const streakAtRisk = streak > 0 && !studiedToday;
  const dailyProgress = dailyTarget > 0 ? Math.min(1, dailyCurrent / dailyTarget) : 0;
  const dailyRemaining = Math.max(0, dailyTarget - dailyCurrent);
  const dailyCompleted = dailyTarget > 0 && dailyCurrent >= dailyTarget;

  useEffect(() => {
    if (dailyCompleted && !dailyCelebratedRef.current) {
      dailyCelebratedRef.current = true;
      showCelebration('daily', t.home.dailyReached, `${dailyTarget} ${t.home.dailyReachedDesc}`, '🎉');
    }
  }, [dailyCompleted, dailyTarget, showCelebration, t]);

  useEffect(() => {
    if (studiedToday && streak > 0) {
      Animated.sequence([
        Animated.timing(streakPulse, { toValue: 1.08, duration: 200, useNativeDriver: true }),
        Animated.timing(streakPulse, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [studiedToday, streak]);

  const firstName = session?.user?.email?.split('@')[0] ?? '';
  const h = new Date().getHours();
  const greeting = h < 12 ? t.home.greetingMorning : h < 18 ? t.home.greetingAfternoon : t.home.greetingEvening;
  const emoji = LEVEL_EMOJI[Math.min(creatureLevel, LEVEL_EMOJI.length - 1)];

  const handleAction = (tab: string, screen?: string) => {
    const nav = navigation as { navigate: (name: string, params?: { screen: string }) => void };
    if (screen) nav.navigate(tab, { screen });
    else nav.navigate(tab);
  };

  const handleQuickAction = (action: { tab: string; screen?: string }) => {
    handleAction(action.tab, action.screen);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, { backgroundColor: theme.colors.primary + '08', borderRadius: 24, padding: 24, marginBottom: 20 }]}>
        <AppTextSecondary variant="bodySmall" style={styles.greeting}>{greeting} 👋</AppTextSecondary>
        <AppText variant="h1" color={theme.colors.text} style={styles.title}>
          {firstName ? `${firstName}, ` : ''}{t.home.readyToRevise}
        </AppText>
        <AppTextSecondary variant="bodySmall" style={styles.tagline}>{t.home.tagline} ✨</AppTextSecondary>
      </View>

      {/* Créature affamée */}
      {creatureHungry && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => (navigation as any).navigate('Créature')}
          style={[styles.cardsDueCard, { backgroundColor: theme.colors.accent ?? '#F59E0B' }]}
        >
          <Text style={styles.cardsDueIcon}>🥚</Text>
          <View style={styles.cardsDueText}>
            <AppText variant="body" color="#fff" style={styles.cardsDueTitle}>{t.home.creatureHungry}</AppText>
            <AppText variant="caption" color="rgba(255,255,255,0.9)" style={styles.cardsDueSub}>{t.home.creatureHungryAction}</AppText>
          </View>
        </TouchableOpacity>
      )}

      {/* Cartes à réviser */}
      {cardsDue > 0 && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => handleAction('Apprendre', 'Flashcards')}
          style={[styles.cardsDueCard, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={styles.cardsDueIcon}>📚</Text>
          <View style={styles.cardsDueText}>
            <AppText variant="body" color="#fff" style={styles.cardsDueTitle}>{cardsDue} {cardsDue > 1 ? t.home.cardsToReviewMany : t.home.cardsToReviewOne}</AppText>
            <AppText variant="caption" color="rgba(255,255,255,0.9)" style={styles.cardsDueSub}>{t.home.tapToStart}</AppText>
          </View>
        </TouchableOpacity>
      )}

      {/* Série (streak) */}
      <View style={[
        styles.streakCard,
        {
          backgroundColor: streakAtRisk ? (theme.colors.error ?? '#EF4444') + '18' : theme.colors.surface,
          borderLeftColor: streakAtRisk ? (theme.colors.error ?? '#EF4444') : theme.colors.primary,
        },
      ]}>
        <Animated.View style={{ transform: [{ scale: streakPulse }] }}>
          <Text style={styles.streakIcon}>🔥</Text>
        </Animated.View>
        <View style={styles.streakText}>
          <Text style={[styles.streakTitle, { color: theme.colors.text }]}>
            {t.home.streak} {streak} {streak !== 1 ? t.home.streakDayMany : t.home.streakDayOne}
          </Text>
          <Text style={[styles.streakSub, { color: theme.colors.textSecondary }]}>
            {streakAtRisk
              ? t.home.streakAtRisk
              : studiedToday
                ? t.home.streakDone
                : streak === 0
                  ? t.home.streakStart
                  : t.home.streakContinue}
          </Text>
        </View>
      </View>

      {/* Défi quotidien */}
      <View style={[styles.dailyCard, { backgroundColor: theme.colors.surface, ...shadows.sm }]}>
        <Text style={styles.dailyIcon}>🎯</Text>
        <View style={styles.dailyContent}>
          <AppText variant="label" color={theme.colors.text} style={styles.dailyTitle}>
            {t.home.dailyChallenge} {dailyCurrent} / {dailyTarget} min
          </AppText>
          <View style={[styles.dailyBar, { backgroundColor: theme.colors.surfaceMuted }]}>
            <View
              style={[
                styles.dailyBarFill,
                { width: `${dailyProgress * 100}%`, backgroundColor: theme.colors.secondary ?? theme.colors.primary },
              ]}
            />
          </View>
          <AppTextSecondary variant="caption" style={styles.dailyHint}>
            {dailyCurrent >= dailyTarget
              ? `${t.home.dailyTargetReached} 🎉`
              : dailyRemaining > 0
                ? `${t.home.dailyRemaining} ${dailyRemaining} ${t.home.dailyMinLeft}`
                : t.home.dailyDefinedIn}
          </AppTextSecondary>
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsRow, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.statItem}>
          <Text style={styles.statEmoji}>{emoji}</Text>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{t.home.level} {creatureLevel + 1}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{t.home.creature}</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{studyMinutes}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{t.home.minStudied}</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: theme.colors.text }]}>{cardsReviewed}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{t.home.cardsReviewed}</Text>
        </View>
      </View>

      <AppText variant="h3" color={theme.colors.text} style={styles.sectionTitle}>{t.home.quickAccess}</AppText>
      <View style={styles.actionsGrid}>
        {[
          { id: 'classroom', tab: 'Apprendre', screen: 'Classroom', icon: '📺', label: t.home.classroom, desc: t.home.classroomDesc, color: theme.colors.primary },
          { id: 'apprendre', tab: 'Apprendre', icon: '📚', label: t.home.learn, desc: t.home.learnDesc, color: '#6366F1' },
          { id: 'anatomy', tab: 'Apprendre', screen: 'Anatomy', icon: '🦴', label: t.home.anatomy, desc: t.home.anatomyDesc, color: '#8B5CF6' },
          { id: 'creer', tab: 'Créer', icon: '✏️', label: t.home.create, desc: t.home.createDesc, color: '#0EA5E9' },
          { id: 'creature', tab: 'Créature', icon: '🐣', label: t.home.myCreature, desc: t.home.creatureDesc, color: '#10B981' },
        ].map((action) => (
          <TouchableOpacity
            key={action.id}
            activeOpacity={0.85}
            onPress={() => handleQuickAction(action)}
            style={[
              styles.actionCard,
              {
                backgroundColor: theme.colors.surface,
                borderLeftColor: action.color,
                ...shadows.sm,
              },
            ]}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: action.color + '20' }]}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
            </View>
            <View style={styles.actionTextWrap}>
              <AppText variant="label" color={theme.colors.text} style={styles.actionLabel}>{action.label}</AppText>
              <AppTextSecondary variant="caption" style={styles.actionDesc}>{action.desc}</AppTextSecondary>
            </View>
            <Text style={[styles.actionArrow, { color: action.color }]}>→</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => handleAction('Apprendre')}
        style={[styles.cta, { backgroundColor: theme.colors.primary }]}
      >
        <AppText variant="button" color={theme.colors.buttonText} style={styles.ctaText}>{t.home.startRevision}</AppText>
        <AppText variant="caption" color="rgba(255,255,255,0.85)" style={styles.ctaSubtext}>{t.home.ctaSubtext}</AppText>
      </TouchableOpacity>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    hero: { marginBottom: 20 },
    greeting: { marginTop: 4 },
    title: { marginTop: 4 },
    tagline: { marginTop: 8 },
    cardsDueCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 16,
      marginBottom: 16,
    },
    cardsDueIcon: { fontSize: 32, marginRight: 16 },
    cardsDueText: { flex: 1 },
    cardsDueTitle: {},
    cardsDueSub: { marginTop: 2 },
    streakCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 16,
      borderLeftWidth: 6,
      marginBottom: 16,
    },
    streakIcon: { fontSize: 32, marginRight: 16 },
    streakText: { flex: 1 },
    streakTitle: {},
    streakSub: { marginTop: 4 },
    dailyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 16,
      marginBottom: 24,
    },
    dailyIcon: { fontSize: 32, marginRight: 16 },
    dailyContent: { flex: 1 },
    dailyTitle: {},
    dailyBar: { height: 8, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
    dailyBarFill: { height: '100%', borderRadius: 4 },
    dailyHint: { marginTop: 8 },
    statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      padding: 20,
      borderRadius: 20,
      marginBottom: 24,
    },
    statItem: { alignItems: 'center', flex: 1 },
    statEmoji: { fontSize: 28, marginBottom: 4 },
    statValue: {},
    statLabel: { marginTop: 2 },
    statDivider: { width: 1, height: 36 },
    sectionTitle: { marginBottom: 16 },
    actionsGrid: { gap: 12 },
    actionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      borderRadius: 20,
      borderLeftWidth: 6,
      marginBottom: 12,
    },
    actionIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    actionIcon: { fontSize: 24 },
    actionTextWrap: { flex: 1 },
    actionLabel: {},
    actionDesc: { marginTop: 2 },
    actionArrow: { fontSize: 20, fontWeight: '700' },
    cta: {
      marginTop: 24,
      padding: 24,
      borderRadius: 20,
      alignItems: 'center',
    },
    ctaText: {},
    ctaSubtext: { marginTop: 4 },
  });
}
