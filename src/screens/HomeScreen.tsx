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
  Platform,
  Animated,
} from 'react-native';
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
        <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>{greeting} 👋</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {firstName ? `${firstName}, ` : ''}{t.home.readyToRevise}
        </Text>
        <Text style={[styles.tagline, { color: theme.colors.textSecondary }]}>
          {t.home.tagline} ✨
        </Text>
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
            <Text style={styles.cardsDueTitle}>{t.home.creatureHungry}</Text>
            <Text style={styles.cardsDueSub}>{t.home.creatureHungryAction}</Text>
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
            <Text style={styles.cardsDueTitle}>{cardsDue} {cardsDue > 1 ? t.home.cardsToReviewMany : t.home.cardsToReviewOne}</Text>
            <Text style={styles.cardsDueSub}>{t.home.tapToStart}</Text>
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
      <View style={[styles.dailyCard, { backgroundColor: theme.colors.surface }]}>
        <Text style={styles.dailyIcon}>🎯</Text>
        <View style={styles.dailyContent}>
          <Text style={[styles.dailyTitle, { color: theme.colors.text }]}>
            {t.home.dailyChallenge} {dailyCurrent} / {dailyTarget} min
          </Text>
          <View style={[styles.dailyBar, { backgroundColor: theme.colors.surfaceMuted }]}>
            <View
              style={[
                styles.dailyBarFill,
                { width: `${dailyProgress * 100}%`, backgroundColor: theme.colors.secondary ?? theme.colors.primary },
              ]}
            />
          </View>
          <Text style={[styles.dailyHint, { color: theme.colors.textSecondary }]}>
            {dailyCurrent >= dailyTarget
              ? `${t.home.dailyTargetReached} 🎉`
              : dailyRemaining > 0
                ? `${t.home.dailyRemaining} ${dailyRemaining} ${t.home.dailyMinLeft}`
                : t.home.dailyDefinedIn}
          </Text>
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

      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{t.home.quickAccess}</Text>
      <View style={styles.actionsGrid}>
        {[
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
                ...Platform.select({
                  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
                  android: { elevation: 4 },
                }),
              },
            ]}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: action.color + '20' }]}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
            </View>
            <View style={styles.actionTextWrap}>
              <Text style={[styles.actionLabel, { color: theme.colors.text }]}>{action.label}</Text>
              <Text style={[styles.actionDesc, { color: theme.colors.textSecondary }]}>{action.desc}</Text>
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
        <Text style={styles.ctaText}>{t.home.startRevision}</Text>
        <Text style={styles.ctaSubtext}>{t.home.ctaSubtext}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; medium: string; semiBold: string; bold: string }; fontSize?: Record<string, number> }) {
  const font = theme.fontFamily;
  const fs = theme.fontSize ?? { sm: 14, md: 16, lg: 18, xl: 20, xxl: 26 };
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    hero: { marginBottom: 20 },
    greeting: { fontSize: fs.sm, fontFamily: font?.medium, marginTop: 4 },
    title: { fontSize: fs.xxl, fontFamily: font?.bold, marginTop: 4, letterSpacing: -0.3 },
    tagline: { fontSize: fs.sm, fontFamily: font?.regular, marginTop: 8 },
    cardsDueCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 16,
      marginBottom: 16,
    },
    cardsDueIcon: { fontSize: 32, marginRight: 16 },
    cardsDueText: { flex: 1 },
    cardsDueTitle: { fontSize: fs.lg, fontFamily: font?.bold, color: '#fff' },
    cardsDueSub: { fontSize: fs.sm, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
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
    streakTitle: { fontSize: fs.lg, fontFamily: font?.bold },
    streakSub: { fontSize: fs.sm, marginTop: 4 },
    dailyCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 16,
      marginBottom: 24,
    },
    dailyIcon: { fontSize: 32, marginRight: 16 },
    dailyContent: { flex: 1 },
    dailyTitle: { fontSize: fs.md, fontFamily: font?.bold },
    dailyBar: { height: 8, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
    dailyBarFill: { height: '100%', borderRadius: 4 },
    dailyHint: { fontSize: fs.sm - 1, marginTop: 8 },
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
    statValue: { fontSize: fs.xl, fontFamily: font?.bold },
    statLabel: { fontSize: fs.sm - 2, marginTop: 2 },
    statDivider: { width: 1, height: 36 },
    sectionTitle: { fontSize: fs.lg, fontFamily: font?.bold, marginBottom: 16 },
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
    actionLabel: { fontSize: fs.lg - 1, fontFamily: font?.bold },
    actionDesc: { fontSize: fs.sm - 1, marginTop: 2 },
    actionArrow: { fontSize: 20, fontWeight: '700' },
    cta: {
      marginTop: 24,
      padding: 24,
      borderRadius: 20,
      alignItems: 'center',
    },
    ctaText: { fontSize: fs.lg, fontFamily: font?.bold, color: theme.colors.buttonText },
    ctaSubtext: { fontSize: fs.sm, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  });
}
