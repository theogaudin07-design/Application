/**
 * Ordre - Remettre les étapes dans le bon ordre
 * Division cellulaire, réactions, processus
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { ORDRE_SEQUENCES } from '../data/ordreData';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function OrdreScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [phase, setPhase] = useState<'start' | 'playing' | 'results'>('start');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState<typeof ORDRE_SEQUENCES>([]);
  const [current, setCurrent] = useState<(typeof ORDRE_SEQUENCES)[0] | null>(null);
  const [shuffled, setShuffled] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const startGame = useCallback(() => {
    const seqs = shuffle([...ORDRE_SEQUENCES]).slice(0, 5);
    const first = seqs[0];
    setPhase('playing');
    setScore(0);
    setRound(1);
    setQueue(seqs.slice(1));
    setCurrent(first);
    setShuffled(shuffle([...first.etapes]));
    setSelectedOrder([]);
    setFeedback(null);
  }, []);

  const handleSelect = useCallback(
    (item: string) => {
      if (feedback || !current) return;
      const remaining = shuffled.filter((s) => !selectedOrder.includes(s) || s === item);
      const idx = remaining.indexOf(item);
      if (idx === -1) return;
      const newSelected = [...selectedOrder, item];
      setSelectedOrder(newSelected);

      if (newSelected.length === current.etapes.length) {
        const isCorrect = newSelected.every((s, i) => s === current.etapes[i]);
        setFeedback(isCorrect ? 'correct' : 'wrong');
        if (isCorrect) setScore((s) => s + 1);

        setTimeout(() => {
          if (queue.length === 0) {
            setPhase('results');
            setCurrent(null);
            return;
          }
          const next = queue[0];
          setQueue(queue.slice(1));
          setCurrent(next);
          setShuffled(shuffle([...next.etapes]));
          setSelectedOrder([]);
          setRound((r) => r + 1);
          setFeedback(null);
        }, 1200);
      }
    },
    [current, shuffled, selectedOrder, queue, feedback]
  );

  const handleReset = useCallback(() => {
    if (!current || feedback) return;
    setSelectedOrder([]);
  }, [current, feedback]);

  if (phase === 'start') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]} contentContainerStyle={styles.startContent}>
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.heroCard}>
          <LinearGradient
            colors={['#8B5CF6', '#7C3AED']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <Text style={styles.heroIcon}>📋</Text>
            <Text style={styles.heroTitle}>Ordre</Text>
            <Text style={styles.heroSubtitle}>Remets les étapes dans l'ordre</Text>
          </LinearGradient>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>
            Touche les étapes dans le bon ordre. Mitose, glycolyse, réplication...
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
    const pct = Math.round((score / 5) * 100);
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.resultCard}>
          <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Résultats</Text>
          <View style={styles.scoreCircle}>
            <Text style={[styles.scoreValue, { color: theme.colors.primary }]}>{score}/5</Text>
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
          Séquences {round}/5
        </Text>
        <Text style={[styles.scoreText, { color: theme.colors.primary }]}>{score} ✓</Text>
      </View>

      {current && (
        <>
          <Animated.View entering={FadeIn.duration(300)} style={styles.questionCard}>
            <Text style={[styles.questionText, { color: theme.colors.text }]}>{current.titre}</Text>
            <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
              Touche les étapes dans l'ordre
            </Text>
          </Animated.View>

          <View style={styles.selectedArea}>
            {selectedOrder.map((item, i) => (
              <View key={`${item}-${i}`} style={[styles.selectedItem, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.orderNum, { color: theme.colors.primary }]}>{i + 1}</Text>
                <Text style={[styles.selectedText, { color: theme.colors.text }]}>{item}</Text>
              </View>
            ))}
            {selectedOrder.length > 0 && !feedback && (
              <TouchableOpacity onPress={handleReset} style={[styles.resetBtn, { borderColor: theme.colors.border }]}>
                <Text style={[styles.resetText, { color: theme.colors.textSecondary }]}>Recommencer</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.optionsScroll} contentContainerStyle={styles.optionsGrid}>
            {shuffled
              .filter((s) => !selectedOrder.includes(s))
              .map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.optionBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                  onPress={() => handleSelect(item)}
                  disabled={!!feedback}
                >
                  <Text style={[styles.optionText, { color: theme.colors.text }]}>{item}</Text>
                </TouchableOpacity>
              ))}
          </ScrollView>

          {feedback && (
            <Animated.View entering={FadeIn} style={[styles.feedbackCard, feedback === 'correct' ? styles.feedbackCorrect : styles.feedbackWrong]}>
              <Text style={styles.feedbackText}>
                {feedback === 'correct' ? '✓ Correct !' : '✗ Ordre correct :'}
              </Text>
              {feedback === 'wrong' && (
                <Text style={[styles.correctOrder, { color: theme.colors.text }]}>
                  {current.etapes.join(' → ')}
                </Text>
              )}
            </Animated.View>
          )}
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
      marginBottom: 16,
      padding: 20,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      alignItems: 'center',
    },
    questionText: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
    questionHint: { fontSize: 14, marginTop: 8 },
    selectedArea: { paddingHorizontal: 16, marginBottom: 16, minHeight: 80 },
    selectedItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      marginBottom: 8,
    },
    orderNum: { fontSize: 16, fontWeight: '800', width: 28 },
    selectedText: { fontSize: 16, flex: 1 },
    resetBtn: { alignSelf: 'flex-start', padding: 8, borderRadius: 8, borderWidth: 1, marginTop: 4 },
    resetText: { fontSize: 14 },
    optionsScroll: { flex: 1 },
    optionsGrid: { padding: 16, gap: 10 },
    optionBtn: { padding: 16, borderRadius: 12, borderWidth: 2 },
    optionText: { fontSize: 16, textAlign: 'center' },
    feedbackCard: { margin: 16, padding: 16, borderRadius: 12 },
    feedbackCorrect: { backgroundColor: '#22C55E30', borderWidth: 2, borderColor: '#22C55E' },
    feedbackWrong: { backgroundColor: '#EF444430', borderWidth: 2, borderColor: '#EF4444' },
    feedbackText: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
    correctOrder: { fontSize: 14 },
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
