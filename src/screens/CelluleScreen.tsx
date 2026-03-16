/**
 * Cellule - Organite ↔ Fonction
 * Style premium pour lycéens
 */
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { ORGANITES } from '../data/celluleData';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function CelluleScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [phase, setPhase] = useState<'start' | 'playing' | 'results'>('start');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState<typeof ORGANITES>([]);
  const [current, setCurrent] = useState<(typeof ORGANITES)[0] | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const startGame = useCallback(() => {
    const shuffled = shuffle([...ORGANITES]).slice(0, 10);
    const first = shuffled[0];
    const allFonctions = ORGANITES.map((o) => o.fonction);
    const wrong = shuffle(allFonctions.filter((f) => f !== first.fonction)).slice(0, 3);
    setPhase('playing');
    setScore(0);
    setRound(1);
    setQueue(shuffled.slice(1));
    setCurrent(first);
    setOptions(shuffle([first.fonction, ...wrong]));
    setFeedback(null);
  }, []);

  const handleAnswer = useCallback(
    (answer: string) => {
      if (!current || feedback) return;
      const isCorrect = answer === current.fonction;
      setFeedback(isCorrect ? 'correct' : 'wrong');
      if (isCorrect) setScore((s) => s + 1);

      setTimeout(() => {
        if (queue.length === 0) {
          setPhase('results');
          setCurrent(null);
          return;
        }
        const next = queue[0];
        const allFonctions = ORGANITES.map((o) => o.fonction);
        const wrong = shuffle(allFonctions.filter((f) => f !== next.fonction)).slice(0, 3);
        setQueue(queue.slice(1));
        setCurrent(next);
        setOptions(shuffle([next.fonction, ...wrong]));
        setRound((r) => r + 1);
        setFeedback(null);
      }, 800);
    },
    [current, queue, feedback]
  );

  if (phase === 'start') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]} contentContainerStyle={styles.startContent}>
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.heroCard}>
          <LinearGradient
            colors={['#06B6D4', '#0891B2']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <Text style={styles.heroIcon}>🔬</Text>
            <Text style={styles.heroTitle}>Cellule</Text>
            <Text style={styles.heroSubtitle}>Organite ↔ Fonction</Text>
          </LinearGradient>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
            Associe chaque organite à sa fonction. 10 questions pour tester tes connaissances.
          </Text>
          <TouchableOpacity onPress={startGame} activeOpacity={0.9}>
            <LinearGradient
              colors={[theme.colors.primary, theme.colors.primary + 'CC']}
              style={styles.startBtn}
            >
              <Text style={styles.startBtnText}>Commencer</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    );
  }

  if (phase === 'results') {
    const pct = Math.round((score / 10) * 100);
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.resultCard}>
          <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Résultats</Text>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreValue, { color: theme.colors.primary }]}>{score}/10</Text>
            <Text style={[styles.scorePct, { color: theme.colors.textSecondary }]}>{pct}%</Text>
          </View>
          <TouchableOpacity onPress={() => setPhase('start')} style={[styles.retryBtn, { borderColor: theme.colors.border }]}>
            <Text style={[styles.retryText, { color: theme.colors.text }]}>Rejouer</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: gameBg }]}>
      <View style={styles.header}>
        <Text style={[styles.roundText, { color: theme.colors.textSecondary }]}>
          Question {round}/10
        </Text>
        <Text style={[styles.scoreText, { color: theme.colors.primary }]}>{score} ✓</Text>
      </View>

      {current && (
        <>
          <Animated.View entering={FadeIn.duration(300)} style={styles.questionCard}>
            <Text style={[styles.questionLabel, { color: theme.colors.textSecondary }]}>Quelle est la fonction</Text>
            <Text style={[styles.questionText, { color: theme.colors.text }]}>{current.nom} ?</Text>
          </Animated.View>

          <ScrollView style={styles.optionsScroll} contentContainerStyle={styles.optionsGrid}>
            {options.map((opt) => {
              const isCorrect = opt === current.fonction;
              const showGreen = feedback && isCorrect;
              return (
                <AnimatedTouchable
                  key={opt}
                  entering={FadeInDown.delay(100).springify()}
                  style={[
                    styles.optionBtn,
                    { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
                    showGreen && styles.optionCorrect,
                  ]}
                  onPress={() => handleAnswer(opt)}
                  disabled={!!feedback}
                >
                  <Text
                    style={[
                      styles.optionText,
                      { color: theme.colors.text },
                      feedback && !isCorrect && { opacity: 0.5 },
                    ]}
                    numberOfLines={2}
                  >
                    {opt}
                  </Text>
                </AnimatedTouchable>
              );
            })}
          </ScrollView>
        </>
      )}
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    startContent: { padding: 24, paddingBottom: 48 },
    heroCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 24 },
    heroGradient: { padding: 32, alignItems: 'center' },
    heroIcon: { fontSize: 56, marginBottom: 8 },
    heroTitle: { fontSize: 28, fontWeight: '800', color: '#fff' },
    heroSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.9)' },
    desc: { fontSize: 16, lineHeight: 24, marginBottom: 32 },
    startBtn: { padding: 18, borderRadius: 16, alignItems: 'center' },
    startBtnText: { fontSize: 18, fontWeight: '700', color: '#fff' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
    roundText: { fontSize: 16 },
    scoreText: { fontSize: 18, fontWeight: '700' },
    questionCard: {
      marginHorizontal: 16,
      marginBottom: 24,
      padding: 24,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 6,
    },
    questionLabel: { fontSize: 14, marginBottom: 8 },
    questionText: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
    optionsScroll: { flex: 1 },
    optionsGrid: { padding: 16, gap: 12 },
    optionBtn: {
      padding: 18,
      borderRadius: 14,
      borderWidth: 2,
    },
    optionText: { fontSize: 16, fontWeight: '500', textAlign: 'center' },
    optionCorrect: { backgroundColor: '#22C55E30', borderColor: '#22C55E' },
    results: { justifyContent: 'center', alignItems: 'center' },
    resultCard: { alignItems: 'center', padding: 32 },
    resultTitle: { fontSize: 24, fontWeight: '700', marginBottom: 24 },
    scoreCircle: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: theme.colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 32,
      borderWidth: 4,
      borderColor: theme.colors.primary,
    },
    scoreValue: { fontSize: 36, fontWeight: '800' },
    scorePct: { fontSize: 16 },
    retryBtn: { padding: 16, borderRadius: 12, borderWidth: 2, minWidth: 160, alignItems: 'center' },
    retryText: { fontSize: 16, fontWeight: '600' },
  });
}
