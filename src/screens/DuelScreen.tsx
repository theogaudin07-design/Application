/**
 * Mode Duel - 2 joueurs sur le même téléphone
 * Alternance des tours, score P1 vs P2
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import {
  DUEL_CATEGORIES,
  getDuelQuestions,
  type DuelCategory,
  type DuelQuestion,
} from '../data/duelData';

const ROUNDS_PER_PLAYER = 5;

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function DuelScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [phase, setPhase] = useState<'category' | 'playing' | 'results'>('category');
  const [category, setCategory] = useState<DuelCategory | null>(null);
  const [scoreP1, setScoreP1] = useState(0);
  const [scoreP2, setScoreP2] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  const [queue, setQueue] = useState<DuelQuestion[]>([]);
  const [current, setCurrent] = useState<DuelQuestion | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const startDuel = useCallback((cat: DuelCategory) => {
    const questions = getDuelQuestions(cat);
    const shuffled = shuffle(questions).slice(0, ROUNDS_PER_PLAYER * 2);
    const first = shuffled[0];
    const opts = shuffle([first.correct, ...first.wrongOptions]);
    setCategory(cat);
    setPhase('playing');
    setScoreP1(0);
    setScoreP2(0);
    setCurrentPlayer(1);
    setQueue(shuffled.slice(1));
    setCurrent(first);
    setOptions(opts);
    setRound(1);
    setFeedback(null);
  }, []);

  const handleAnswer = useCallback(
    (answer: string) => {
      if (!current || feedback) return;
      const isCorrect = answer === current.correct;
      setFeedback(isCorrect ? 'correct' : 'wrong');

      if (isCorrect) {
        if (currentPlayer === 1) setScoreP1((s) => s + 1);
        else setScoreP2((s) => s + 1);
      }

      setTimeout(() => {
        if (queue.length === 0) {
          setPhase('results');
          setCurrent(null);
          return;
        }
        const next = queue[0];
        const opts = shuffle([next.correct, ...next.wrongOptions]);
        setQueue(queue.slice(1));
        setCurrent(next);
        setOptions(opts);
        setRound((r) => r + 1);
        setCurrentPlayer((p) => (p === 1 ? 2 : 1));
        setFeedback(null);
      }, 800);
    },
    [current, currentPlayer, queue, feedback]
  );

  if (phase === 'category') {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]} contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.colors.text }]}>⚔️ Mode Duel</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          2 joueurs, même téléphone. Chacun son tour !
        </Text>
        <Text style={[styles.sectionLabel, { color: theme.colors.text }]}>Choisis une catégorie</Text>
        {DUEL_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[styles.categoryCard, { borderLeftColor: theme.colors.primary }]}
            onPress={() => startDuel(cat.id)}
          >
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <View style={styles.categoryText}>
              <Text style={[styles.categoryLabel, { color: theme.colors.text }]}>{cat.label}</Text>
              <Text style={[styles.categoryDesc, { color: theme.colors.textSecondary }]}>{cat.desc}</Text>
            </View>
            <Text style={[styles.arrow, { color: theme.colors.primary }]}>▶</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  }

  if (phase === 'results') {
    const winner = scoreP1 > scoreP2 ? 1 : scoreP1 < scoreP2 ? 2 : 0;
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Fin du duel !</Text>
        <View style={styles.scoreRow}>
          <View style={[styles.scoreBox, winner === 1 && styles.scoreBoxWinner]}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Joueur 1</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{scoreP1}</Text>
          </View>
          <Text style={[styles.vs, { color: theme.colors.textMuted }]}>VS</Text>
          <View style={[styles.scoreBox, winner === 2 && styles.scoreBoxWinner]}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Joueur 2</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{scoreP2}</Text>
          </View>
        </View>
        <Text style={[styles.winnerText, { color: theme.colors.primary }]}>
          {winner === 0 ? 'Égalité !' : `Joueur ${winner} gagne ! 🎉`}
        </Text>
        <TouchableOpacity
          style={[styles.rematchBtn, { borderColor: theme.colors.border }]}
          onPress={() => setPhase('category')}
        >
          <Text style={[styles.rematchText, { color: theme.colors.text }]}>Nouveau duel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // phase === 'playing'
  const config = DUEL_CATEGORIES.find((c) => c.id === category);

  return (
    <View style={[styles.container, { backgroundColor: gameBg }]}>
      <View style={styles.header}>
        <View style={[styles.playerBadge, currentPlayer === 1 && styles.playerBadgeActive]}>
          <Text style={styles.playerEmoji}>👤</Text>
          <Text style={[styles.playerScore, { color: theme.colors.text }]}>{scoreP1}</Text>
        </View>
        <Text style={[styles.roundText, { color: theme.colors.textSecondary }]}>
          Manche {round} / {ROUNDS_PER_PLAYER * 2}
        </Text>
        <View style={[styles.playerBadge, currentPlayer === 2 && styles.playerBadgeActive]}>
          <Text style={styles.playerEmoji}>👤</Text>
          <Text style={[styles.playerScore, { color: theme.colors.text }]}>{scoreP2}</Text>
        </View>
      </View>

      <Text style={[styles.turnLabel, { color: theme.colors.primary }]}>
        C'est au tour du Joueur {currentPlayer} !
      </Text>

      {current && (
        <>
          <GameCard variant="question" style={styles.questionCard}>
            <Text style={[styles.questionText, { color: theme.colors.text }]}>{current.question}</Text>
            <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
              {config?.desc ?? 'Choisis la bonne réponse'}
            </Text>
          </GameCard>

          <ScrollView style={styles.optionsScroll} contentContainerStyle={styles.optionsGrid}>
            {options.map((opt) => {
              const isCorrectOpt = opt === current.correct;
              const showGreen = feedback && isCorrectOpt;
              return (
                <TouchableOpacity
                  key={opt}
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
                      feedback && !isCorrectOpt && { opacity: 0.4 },
                    ]}
                    numberOfLines={2}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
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
    content: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 26, fontWeight: '700' },
    subtitle: { fontSize: 16, marginTop: 8 },
    sectionLabel: { fontSize: 18, fontWeight: '600', marginTop: 24, marginBottom: 12 },
    categoryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      marginBottom: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
      borderLeftWidth: 6,
    },
    categoryIcon: { fontSize: 32, marginRight: 16 },
    categoryText: { flex: 1 },
    categoryLabel: { fontSize: 18, fontWeight: '700' },
    categoryDesc: { fontSize: 14, marginTop: 4 },
    arrow: { fontSize: 20, fontWeight: '700' },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
    },
    playerBadge: {
      alignItems: 'center',
      padding: 12,
      borderRadius: 12,
      minWidth: 80,
      backgroundColor: theme.colors.surfaceMuted,
    },
    playerBadgeActive: {
      backgroundColor: theme.colors.primary + '30',
      borderWidth: 2,
      borderColor: theme.colors.primary,
    },
    playerEmoji: { fontSize: 24, marginBottom: 4 },
    playerScore: { fontSize: 24, fontWeight: '800' },
    roundText: { fontSize: 14 },
    turnLabel: {
      fontSize: 18,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 16,
    },
    questionCard: {
      marginHorizontal: 16,
      marginBottom: 24,
      padding: 24,
      alignItems: 'center',
    },
    questionText: { fontSize: 28, fontWeight: '700', textAlign: 'center' },
    questionHint: { fontSize: 14, marginTop: 8 },
    optionsScroll: { flex: 1 },
    optionsGrid: { padding: 16, paddingBottom: 32, gap: 12 },
    optionBtn: {
      padding: 18,
      borderRadius: 12,
      borderWidth: 2,
    },
    optionText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
    optionCorrect: { backgroundColor: '#22C55E30', borderColor: '#22C55E' },
    results: { padding: 24, justifyContent: 'center', alignItems: 'center' },
    resultTitle: { fontSize: 28, fontWeight: '700', marginBottom: 32 },
    scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 24, marginBottom: 24 },
    scoreBox: {
      padding: 24,
      borderRadius: 16,
      minWidth: 120,
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
    },
    scoreBoxWinner: {
      borderWidth: 3,
      borderColor: theme.colors.primary,
    },
    scoreLabel: { fontSize: 14, marginBottom: 8 },
    scoreValue: { fontSize: 36, fontWeight: '800' },
    vs: { fontSize: 20, fontWeight: '700' },
    winnerText: { fontSize: 22, fontWeight: '700', marginBottom: 32 },
    rematchBtn: {
      padding: 16,
      borderRadius: 12,
      borderWidth: 2,
      minWidth: 200,
      alignItems: 'center',
    },
    rematchText: { fontSize: 18, fontWeight: '600' },
  });
}
