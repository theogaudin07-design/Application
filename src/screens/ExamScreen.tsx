/**
 * Mode Examen / Concours - Chronométré, une réponse par question, score final
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { QUIZ_THEMES, getQuestionsForTheme } from '../data/quizData';
import { addCorrectAnswers, addStudyMinutes } from '../services/creatureStats';
import { hapticSuccess, hapticLight } from '../utils/haptics';
import type { QuizQuestion } from '../data/quizData';
import type { ContentLevel } from '../data/contentLevels';

const EXAM_DURATION_PER_QUESTION = 90; // secondes par question
const MIN_QUESTIONS = 5;
const MAX_QUESTIONS = 30;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function ExamScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const contentLevel: ContentLevel = 'medecine';

  const [phase, setPhase] = useState<'config' | 'running' | 'results'>('config');
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(15);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);

  const availableThemes = QUIZ_THEMES.filter((t) => {
    const order = { college: 0, lycee: 1, medecine: 2 };
    return order[t.level] <= order[contentLevel];
  });

  const toggleTheme = (id: string) => {
    setSelectedThemes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const startExam = useCallback(() => {
    if (selectedThemes.length === 0) {
      Alert.alert('Choisis au moins un thème');
      return;
    }
    const all: QuizQuestion[] = [];
    selectedThemes.forEach((tid) => {
      all.push(...getQuestionsForTheme(tid, contentLevel));
    });
    const shuffled = shuffle(all);
    const count = Math.min(
      Math.max(questionCount, MIN_QUESTIONS),
      Math.min(MAX_QUESTIONS, shuffled.length)
    );
    const selectedQ = shuffled.slice(0, count);
    setQuestions(selectedQ);
    setIndex(0);
    setScore(0);
    setSelected(null);
    setAnswered(false);
    setTimeLeft(selectedQ.length * EXAM_DURATION_PER_QUESTION);
    setStartTime(Date.now());
    setPhase('running');
  }, [selectedThemes, questionCount, contentLevel]);

  useEffect(() => {
    if (phase !== 'running' || timeLeft <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setPhase('results');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase, timeLeft]);

  const handleSelect = (optIndex: number) => {
    if (answered) return;
    setSelected(optIndex);
    setAnswered(true);
    const q = questions[index];
    if (optIndex === q.correctIndex) {
      hapticSuccess();
      setScore((s) => s + 1);
    } else hapticLight();
  };

  const handleNext = () => {
    if (index >= questions.length - 1) {
      setPhase('results');
      addCorrectAnswers(score).catch(() => {});
      addStudyMinutes(Math.ceil(questions.length / 2)).catch(() => {});
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  if (phase === 'config') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <ScrollView contentContainerStyle={styles.configContent}>
          <Text style={[styles.title, { color: theme.colors.text }]}>📋 Mode Examen / Concours</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Chronométré • Une réponse par question • Score final
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Thèmes</Text>
          <View style={styles.themesRow}>
            {availableThemes.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: selectedThemes.includes(t.id)
                      ? theme.colors.primary + '30'
                      : theme.colors.surface,
                    borderColor: selectedThemes.includes(t.id)
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
                onPress={() => toggleTheme(t.id)}
              >
                <Text style={[styles.themeChipText, { color: theme.colors.text }]}>
                  {t.icon} {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Nombre de questions</Text>
          <View style={styles.countRow}>
            {[10, 15, 20, 25, 30].map((n) => (
              <TouchableOpacity
                key={n}
                style={[
                  styles.countBtn,
                  {
                    backgroundColor: questionCount === n ? theme.colors.primary : theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
                onPress={() => setQuestionCount(n)}
              >
                <Text
                  style={[
                    styles.countBtnText,
                    { color: questionCount === n ? theme.colors.buttonText : theme.colors.text },
                  ]}
                >
                  {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
            ~{EXAM_DURATION_PER_QUESTION}s par question • Pas de retour en arrière
          </Text>

          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: theme.colors.primary }]}
            onPress={startExam}
          >
            <Text style={[styles.startBtnText, { color: theme.colors.buttonText }]}>
              ▶ Démarrer l'examen
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (phase === 'results') {
    const total = questions.length;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    const elapsed = startTime ? Math.round((Date.now() - startTime) / 60) : 0;
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <View style={styles.resultsContent}>
          <Text style={styles.resultEmoji}>{pct >= 80 ? '🏆' : pct >= 50 ? '👍' : '💪'}</Text>
          <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Examen terminé</Text>
          <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
            {score} / {total} ({pct}%)
          </Text>
          <Text style={[styles.resultTime, { color: theme.colors.textSecondary }]}>
            Temps : {elapsed} min
          </Text>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: theme.colors.primary, marginTop: 24 }]}
            onPress={() => setPhase('config')}
          >
            <Text style={[styles.startBtnText, { color: theme.colors.buttonText }]}>
              Nouvel examen
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const q = questions[index];
  if (!q) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
      <View style={styles.examHeader}>
        <View style={[styles.timerBadge, { backgroundColor: timeLeft < 60 ? theme.colors.error + '30' : theme.colors.surface }]}>
          <Text style={[styles.timerText, { color: timeLeft < 60 ? theme.colors.error : theme.colors.text }]}>
            ⏱ {formatTime(timeLeft)}
          </Text>
        </View>
        <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>
          {index + 1} / {questions.length}
        </Text>
      </View>

      <ScrollView style={styles.questionScroll} contentContainerStyle={styles.questionContent}>
        <Text style={[styles.questionText, { color: theme.colors.text }]}>{q.question}</Text>
        <View style={styles.optionsList}>
          {q.options.map((opt, i) => {
            const isCorrect = answered && i === q.correctIndex;
            const isWrong = answered && i === selected && i !== q.correctIndex;
            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.optionBtn,
                  { backgroundColor: theme.colors.surface },
                  isCorrect && { borderColor: theme.colors.primary, borderWidth: 2 },
                  isWrong && { borderColor: theme.colors.error, borderWidth: 2 },
                ]}
                onPress={() => handleSelect(i)}
                disabled={answered}
              >
                <Text style={[styles.optionText, { color: theme.colors.text }]}>{opt}</Text>
                {isCorrect && <Text style={styles.correctMark}>✓</Text>}
                {isWrong && <Text style={[styles.wrongMark, { color: theme.colors.error }]}>✗</Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {answered && (
        <View style={styles.nextBar}>
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleNext}
          >
            <Text style={[styles.nextBtnText, { color: theme.colors.buttonText }]}>
              {index >= questions.length - 1 ? 'Voir le score' : 'Suivant →'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    configContent: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
    subtitle: { fontSize: 15, marginBottom: 24 },
    sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12, marginTop: 16 },
    themesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    themeChip: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
    },
    themeChipText: { fontSize: 14 },
    countRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
    countBtn: {
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    countBtnText: { fontSize: 16, fontWeight: '600' },
    hint: { fontSize: 13, marginTop: 16, fontStyle: 'italic' },
    startBtn: {
      marginTop: 32,
      padding: 16,
      borderRadius: 14,
      alignItems: 'center',
    },
    startBtnText: { fontSize: 16, fontWeight: '700' },
    examHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    timerBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    timerText: { fontSize: 16, fontWeight: '700' },
    progressText: { fontSize: 14 },
    questionScroll: { flex: 1 },
    questionContent: { padding: 24, paddingBottom: 100 },
    questionText: { fontSize: 18, lineHeight: 26, marginBottom: 24 },
    optionsList: { gap: 12 },
    optionBtn: {
      padding: 16,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    optionText: { fontSize: 16, flex: 1 },
    correctMark: { fontSize: 20, color: theme.colors.primary },
    wrongMark: { fontSize: 20 },
    nextBar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 16,
      backgroundColor: theme.colors.background,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    nextBtn: { padding: 16, borderRadius: 14, alignItems: 'center' },
    nextBtnText: { fontSize: 16, fontWeight: '700' },
    resultsContent: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center' },
    resultEmoji: { fontSize: 64, marginBottom: 16 },
    resultTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
    resultScore: { fontSize: 28, fontWeight: '700', marginBottom: 4 },
    resultTime: { fontSize: 14 },
  });
}
