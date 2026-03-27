/**
 * Jeu Biochimie - Acides aminés, acides gras, glucides
 * Mode : Nom → Code/Formule/Type (ou inverse)
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import { AMINO_ACIDS } from '../data/aminoAcids';
import { FATTY_ACIDS } from '../data/fattyAcids';
import { GLUCIDES } from '../data/glucides';

export type BioGameType = 'aminoAcids' | 'fattyAcids' | 'fattyAcidsType' | 'glucides' | 'glucidesFormula';

const GLUCIDE_TYPE_OPTIONS = ['monosaccharide', 'disaccharide', 'polysaccharide', 'oligosaccharide'] as const;
const FATTY_ACID_TYPE_OPTIONS = ['saturé', 'mono-insaturé', 'poly-insaturé', 'trans'] as const;

interface GameItem {
  id: string;
  question: string;
  correct: string;
  allOptions: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildGameItems(gameType: BioGameType): GameItem[] {
  switch (gameType) {
    case 'aminoAcids':
      return AMINO_ACIDS.map((a, i) => ({
        id: `aa-${i}`,
        question: a.name,
        correct: a.code3,
        allOptions: AMINO_ACIDS.map((x) => x.code3),
      }));
    case 'fattyAcids':
      return FATTY_ACIDS.map((a, i) => ({
        id: `fa-${i}`,
        question: a.name,
        correct: a.formula,
        allOptions: FATTY_ACIDS.map((x) => x.formula),
      }));
    case 'fattyAcidsType':
      return FATTY_ACIDS.map((a, i) => ({
        id: `fa-t-${i}`,
        question: a.name,
        correct: a.type,
        allOptions: [...FATTY_ACID_TYPE_OPTIONS],
      }));
    case 'glucides':
      return GLUCIDES.map((a, i) => ({
        id: `gl-${i}`,
        question: a.name,
        correct: a.type,
        allOptions: [...GLUCIDE_TYPE_OPTIONS],
      }));
    case 'glucidesFormula':
      return GLUCIDES.filter((g) => g.formula).map((a, i) => ({
        id: `gl-f-${i}`,
        question: a.name,
        correct: a.formula!,
        allOptions: [...new Set(GLUCIDES.filter((g) => g.formula).map((x) => x.formula!))],
      }));
    default:
      return [];
  }
}

const GAME_CONFIG: Record<BioGameType, { title: string; hint: string }> = {
  aminoAcids: { title: 'Acides Aminés', hint: 'Quel est le code 3 lettres ?' },
  fattyAcids: { title: 'Acides Gras', hint: 'Quelle est la formule ?' },
  fattyAcidsType: { title: 'Acides Gras', hint: 'Quel est le type (saturé, mono/poly-insaturé) ?' },
  glucides: { title: 'Glucides', hint: 'Quel est le type ?' },
  glucidesFormula: { title: 'Glucides', hint: 'Quelle est la formule ?' },
};

interface BioGameScreenProps {
  gameType: BioGameType;
}

export function BioGameScreen({ gameType }: BioGameScreenProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const config = GAME_CONFIG[gameType];
  const allItems = buildGameItems(gameType);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [queue, setQueue] = useState<GameItem[]>([]);
  const [current, setCurrent] = useState<GameItem | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error' | null>(null);
  const [feedbackAnim] = useState(() => new Animated.Value(0));

  const startGame = useCallback(() => {
    const shuffled = shuffle(allItems);
    const first = shuffled[0];
    const wrongValues = [...new Set(allItems.filter((i) => i.correct !== first.correct).map((i) => i.correct))];
    const wrong = shuffle(wrongValues).slice(0, 3);
    setQueue(shuffled.slice(1));
    setCurrent(first);
    setOptions(shuffle([first.correct, ...wrong]));
    setScore(0);
    setRound(1);
    setMessage(null);
  }, [allItems]);

  const pickNext = useCallback(
    (q: GameItem[]) => {
      if (q.length === 0) {
        setCurrent(null);
        return;
      }
      const next = q[0];
      const wrongValues = [...new Set(allItems.filter((i) => i.correct !== next.correct).map((i) => i.correct))];
      const wrong = shuffle(wrongValues).slice(0, 3);
      setQueue(q.slice(1));
      setCurrent(next);
      setOptions(shuffle([next.correct, ...wrong]));
      setRound((r) => r + 1);
    },
    [allItems]
  );

  const handleAnswer = useCallback(
    (selected: string) => {
      if (!current) return;
      if (selected === current.correct) {
        setScore((s) => s + 1);
        setMessage('Bien joué !');
        setFeedbackType('success');
      } else {
        setMessage(`Faux — Réponse : ${current.correct}`);
        setFeedbackType('error');
      }
      feedbackAnim.setValue(0);
      Animated.sequence([
        Animated.timing(feedbackAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
        Animated.timing(feedbackAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start();
      setTimeout(() => {
        setMessage(null);
        setFeedbackType(null);
        if (queue.length === 0) {
          setCurrent(null);
        } else {
          pickNext(queue);
        }
      }, 800);
    },
    [current, queue, pickNext, feedbackAnim]
  );

  if (allItems.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Données manquantes</Text>
      </View>
    );
  }

  if (!current && round === 0) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]}>
        <View style={styles.settings}>
          <Text style={[styles.title, { color: theme.colors.text }]}>{config.title}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Associe le nom au code / formule / type
          </Text>
          <Text style={[styles.count, { color: theme.colors.textSecondary }]}>
            {allItems.length} items
          </Text>
          <TouchableOpacity style={[styles.startBtn, { backgroundColor: theme.colors.primary }]} onPress={startGame}>
            <Text style={styles.startBtnText}>Commencer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (!current && round > 0) {
    return (
      <View style={[styles.container, styles.results, { backgroundColor: gameBg }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Résultats</Text>
        <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
          {score} / {round} bonnes réponses
        </Text>
        <TouchableOpacity style={[styles.startBtn, { backgroundColor: theme.colors.primary }]} onPress={startGame}>
          <Text style={styles.startBtnText}>Rejouer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: gameBg }]}>
      <View style={styles.header}>
        <Text style={[styles.score, { color: theme.colors.primary }]}>Score : {score}</Text>
        <Text style={[styles.round, { color: theme.colors.textSecondary }]}>
          {round} / {allItems.length}
        </Text>
      </View>

      {current && (
        <GameCard variant="question" style={styles.questionCard}>
          <Text style={[styles.question, { color: theme.colors.text }]}>{current.question}</Text>
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>{config.hint}</Text>
        </GameCard>
      )}

      <View style={styles.options}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            activeOpacity={0.8}
            onPress={() => handleAnswer(opt)}
            disabled={!!message}
          >
            <GameCard variant="option" style={[styles.optionBtn, { borderColor: theme.colors.border }]}>
              <Text style={[styles.optionText, { color: theme.colors.text }]}>{opt}</Text>
            </GameCard>
          </TouchableOpacity>
        ))}
      </View>

      {message && (
        <Animated.View
          style={[
            styles.feedbackWrap,
            {
              transform: [{ scale: feedbackAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.05] }) }],
              opacity: feedbackAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
            },
          ]}
        >
          <Text
            style={[
              styles.message,
              { color: feedbackType === 'success' ? '#22C55E' : feedbackType === 'error' ? '#EF4444' : theme.colors.primary },
            ]}
          >
            {message}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1, padding: 24 },
    settings: { paddingTop: 24 },
    title: { fontSize: 26, fontWeight: '700' },
    subtitle: { fontSize: 16, marginTop: 8 },
    count: { fontSize: 14, marginTop: 4, marginBottom: 24 },
    startBtn: {
      padding: 16,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
    },
    startBtnText: { fontSize: 18, fontWeight: '600', color: theme.colors.buttonText },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    score: { fontSize: 18, fontWeight: '600' },
    round: { fontSize: 16 },
    questionCard: { marginBottom: 24, alignItems: 'center' },
    question: { fontSize: 28, fontWeight: '700' },
    hint: { fontSize: 14, marginTop: 8 },
    options: { gap: 12 },
    optionBtn: {
      padding: 16,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
    },
    optionText: { fontSize: 18, fontWeight: '500' },
    feedbackWrap: { marginTop: 20 },
    message: { marginTop: 24, fontSize: 18, fontWeight: '600', textAlign: 'center' },
    results: { justifyContent: 'center' },
    resultScore: { fontSize: 28, fontWeight: '700', marginTop: 24, textAlign: 'center' },
  });
}
