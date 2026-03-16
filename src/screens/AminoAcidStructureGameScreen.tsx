/**
 * Jeu Structure - Identifier l'acide aminé à partir des composants de la chaîne latérale R
 */
import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { GameCard } from '../components/GameCard';
import { AMINO_ACID_STRUCTURES } from '../data/aminoAcidStructures';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function AminoAcidStructureGameScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const gameBg = theme.colors.gameBg ?? theme.colors.background;

  const [queue, setQueue] = useState<typeof AMINO_ACID_STRUCTURES>([]);
  const [current, setCurrent] = useState<(typeof AMINO_ACID_STRUCTURES)[0] | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const startGame = useCallback(() => {
    const shuffled = shuffle([...AMINO_ACID_STRUCTURES]);
    const first = shuffled[0];
    const wrongPool = AMINO_ACID_STRUCTURES.filter((a) => a.code3 !== first.code3);
    const wrong = shuffle(wrongPool)
      .slice(0, 3)
      .map((a) => a.code3);
    setQueue(shuffled.slice(1));
    setCurrent(first);
    setOptions(shuffle([first.code3, ...wrong]));
    setScore(0);
    setRound(1);
    setMessage(null);
  }, []);

  const pickNext = useCallback((q: typeof AMINO_ACID_STRUCTURES) => {
    if (q.length === 0) {
      setCurrent(null);
      return;
    }
    const next = q[0];
    const wrongPool = AMINO_ACID_STRUCTURES.filter((a) => a.code3 !== next.code3);
    const wrong = shuffle(wrongPool)
      .slice(0, 3)
      .map((a) => a.code3);
    setQueue(q.slice(1));
    setCurrent(next);
    setOptions(shuffle([next.code3, ...wrong]));
    setRound((r) => r + 1);
  }, []);

  const handleAnswer = useCallback(
    (selected: string) => {
      if (!current) return;
      if (selected === current.code3) {
        setScore((s) => s + 1);
        setMessage('Bien joué !');
      } else {
        setMessage(`Faux — Réponse : ${current.code3} (${current.name})`);
      }
      setTimeout(() => {
        setMessage(null);
        if (queue.length === 0) {
          setCurrent(null);
        } else {
          pickNext(queue);
        }
      }, 800);
    },
    [current, queue, pickNext]
  );

  if (!current && round === 0) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: gameBg }]}>
        <View style={styles.settings}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Structure des Acides Aminés</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Identifie l'acide aminé à partir des composants de sa chaîne latérale R
          </Text>
          <Text style={[styles.count, { color: theme.colors.textSecondary }]}>
            {AMINO_ACID_STRUCTURES.length} acides aminés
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
          {round} / {AMINO_ACID_STRUCTURES.length}
        </Text>
      </View>

      {current && (
        <GameCard variant="question" style={styles.questionCard}>
          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            Chaîne latérale R :
          </Text>
          <Text style={[styles.rGroup, { color: theme.colors.text }]}>{current.rGroup}</Text>
          <Text style={[styles.componentsLabel, { color: theme.colors.textSecondary }]}>
            Composants : {current.rComponents.join(', ')}
          </Text>
          <Text style={[styles.questionHint, { color: theme.colors.textSecondary }]}>
            Quel acide aminé ?
          </Text>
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
            <GameCard variant="option" style={styles.optionBtn}>
              <Text style={[styles.optionText, { color: theme.colors.text }]}>{opt}</Text>
            </GameCard>
          </TouchableOpacity>
        ))}
      </View>

      {message && (
        <Text style={[styles.message, { color: theme.colors.primary }]}>{message}</Text>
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
      alignItems: 'center',
    },
    startBtnText: { fontSize: 18, fontWeight: '600', color: theme.colors.buttonText },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    score: { fontSize: 18, fontWeight: '600' },
    round: { fontSize: 16 },
    questionCard: { marginBottom: 24, alignItems: 'center' },
    hint: { fontSize: 14 },
    rGroup: { fontSize: 24, fontWeight: '700', marginTop: 8, fontFamily: 'monospace' },
    componentsLabel: { fontSize: 14, marginTop: 12 },
    questionHint: { fontSize: 14, marginTop: 8 },
    options: { gap: 12 },
    optionBtn: {
      padding: 16,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: theme.colors.border,
      alignItems: 'center',
    },
    optionText: { fontSize: 18, fontWeight: '500' },
    message: { marginTop: 24, fontSize: 18, fontWeight: '600', textAlign: 'center' },
    results: { justifyContent: 'center' },
    resultScore: { fontSize: 28, fontWeight: '700', marginTop: 24, textAlign: 'center' },
  });
}
