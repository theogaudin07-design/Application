import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { AMINO_ACIDS } from '../data/aminoAcids';
import { FATTY_ACIDS } from '../data/fattyAcids';
import { GLUCIDES } from '../data/glucides';

type BuildCategory = 'aa' | 'ag' | 'gl';

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function BioConstructionScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [category, setCategory] = useState<BuildCategory>('aa');
  const [seed, setSeed] = useState(() => Math.random());
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const payload = useMemo(() => {
    if (category === 'aa') {
      const target = AMINO_ACIDS[Math.floor(seed * AMINO_ACIDS.length)];
      return {
        title: target.name,
        steps: [
          { key: 'code1', label: 'Code 1 lettre', correct: target.code1, options: shuffle(AMINO_ACIDS.map((a) => a.code1)).slice(0, 4) },
          { key: 'code3', label: 'Code 3 lettres', correct: target.code3, options: shuffle(AMINO_ACIDS.map((a) => a.code3)).slice(0, 4) },
          { key: 'essential', label: 'Essentiel ?', correct: target.essential ? 'Oui' : 'Non', options: ['Oui', 'Non'] },
        ],
      };
    }
    if (category === 'ag') {
      const target = FATTY_ACIDS[Math.floor(seed * FATTY_ACIDS.length)];
      return {
        title: target.name,
        steps: [
          { key: 'formula', label: 'Formule', correct: target.formula, options: shuffle(FATTY_ACIDS.map((a) => a.formula)).slice(0, 4) },
          { key: 'type', label: 'Type', correct: target.type, options: ['saturé', 'mono-insaturé', 'poly-insaturé'] },
          { key: 'carbons', label: 'Nombre de carbones', correct: String(target.carbonCount), options: shuffle(FATTY_ACIDS.map((a) => String(a.carbonCount))).slice(0, 4) },
        ],
      };
    }
    const target = GLUCIDES[Math.floor(seed * GLUCIDES.length)];
    const formulas = Array.from(new Set(GLUCIDES.map((g) => g.formula ?? 'Aucune')));
    return {
      title: target.name,
      steps: [
        { key: 'type', label: 'Type', correct: target.type, options: ['monosaccharide', 'disaccharide', 'polysaccharide'] },
        { key: 'formula', label: 'Formule / composition', correct: target.formula ?? 'Aucune', options: shuffle(formulas).slice(0, 4) },
      ],
    };
  }, [category, seed]);

  const allAnswered = payload.steps.every((s) => !!answers[s.key]);
  const score = payload.steps.reduce((acc, s) => acc + (answers[s.key] === s.correct ? 1 : 0), 0);

  const resetRound = () => {
    setSeed(Math.random());
    setAnswers({});
    setShowResult(false);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Mode Construction Bio</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        On te donne le nom, tu construis la molécule étape par étape.
      </Text>

      <View style={styles.tabs}>
        {[
          { id: 'aa', label: 'AA' },
          { id: 'ag', label: 'AG' },
          { id: 'gl', label: 'Glucides' },
        ].map((t) => (
          <TouchableOpacity
            key={t.id}
            style={[styles.tab, category === t.id && { backgroundColor: theme.colors.primary }]}
            onPress={() => {
              setCategory(t.id as BuildCategory);
              resetRound();
            }}
          >
            <Text style={{ color: category === t.id ? theme.colors.buttonText : theme.colors.text }}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.targetLabel, { color: theme.colors.textSecondary }]}>Molécule cible</Text>
        <Text style={[styles.targetTitle, { color: theme.colors.text }]}>{payload.title}</Text>
      </View>

      {payload.steps.map((step) => (
        <View key={step.key} style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.stepLabel, { color: theme.colors.text }]}>{step.label}</Text>
          <View style={styles.optionsRow}>
            {step.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[
                  styles.opt,
                  { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                  answers[step.key] === opt && { borderColor: theme.colors.primary, borderWidth: 2 },
                ]}
                onPress={() => setAnswers((prev) => ({ ...prev, [step.key]: opt }))}
              >
                <Text style={{ color: theme.colors.text }}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.validateBtn, { backgroundColor: theme.colors.primary, opacity: allAnswered ? 1 : 0.5 }]}
        disabled={!allAnswered}
        onPress={() => setShowResult(true)}
      >
        <Text style={{ color: theme.colors.buttonText, fontWeight: '700' }}>Valider la construction</Text>
      </TouchableOpacity>

      {showResult && (
        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.result, { color: score === payload.steps.length ? '#22C55E' : theme.colors.text }]}>
            {score}/{payload.steps.length} éléments corrects
          </Text>
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: theme.colors.primary + '20' }]} onPress={resetRound}>
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>Nouvelle molécule</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { marginTop: 6, marginBottom: 14 },
    tabs: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    tab: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: theme.colors.surface },
    card: { borderRadius: 14, padding: 14, marginBottom: 10 },
    targetLabel: { fontSize: 12 },
    targetTitle: { marginTop: 4, fontSize: 20, fontWeight: '700' },
    stepLabel: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
    optionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    opt: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, borderWidth: 1 },
    validateBtn: { marginTop: 6, borderRadius: 12, padding: 14, alignItems: 'center' },
    result: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
    nextBtn: { marginTop: 10, borderRadius: 10, padding: 12, alignItems: 'center' },
  });
}
