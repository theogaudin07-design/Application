/**
 * Quiz rapides - QCM par thème avec score et historique
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { QUIZ_THEMES, getQuestionsForTheme } from '../data/quizData';
import {
  loadQuizHistory,
  getQuizScoreFormat,
  setQuizScoreFormat,
  formatQuizScore,
  type QuizSession,
  type QuizScoreFormat,
} from '../services/quizStorage';
import { hapticSuccess, hapticLight } from '../utils/haptics';
import { useNavigation } from '@react-navigation/native';

export function QuizScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const contentLevel = 'medecine' as const;
  const styles = createStyles(theme);

  const [history, setHistory] = useState<QuizSession[]>([]);
  const [scoreFormat, setScoreFormat] = useState<QuizScoreFormat>('percent');

  useEffect(() => {
    getQuizScoreFormat().then(setScoreFormat);
  }, []);
  const [selectedTheme, setSelectedTheme] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    const h = await loadQuizHistory();
    setHistory(h);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const availableThemes = QUIZ_THEMES.filter((t) => {
    const order = { college: 0, lycee: 1, medecine: 2 };
    return order[t.level] <= order[contentLevel];
  });

  const avgDisplay = history.length > 0
    ? formatQuizScore(
        history.reduce((s, h) => s + h.score, 0),
        history.reduce((s, h) => s + h.total, 0),
        scoreFormat
      )
    : (scoreFormat === 'percent' ? '0%' : '0/20');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>📝 Quiz rapides</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            QCM par thème • Score et historique
          </Text>
          <TouchableOpacity
            style={[styles.pdfAiBtn, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('PDFQuizGenerator')}
          >
            <Text style={[styles.pdfAiBtnText, { color: theme.colors.primary }]}>🤖 Générer un quiz depuis PDF + IA</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.colors.primary }]}>{history.length}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Quiz passés</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />
            <TouchableOpacity
              style={styles.statItem}
              onPress={async () => {
                const next = scoreFormat === 'percent' ? 'sur20' : 'percent';
                await setQuizScoreFormat(next);
                setScoreFormat(next);
              }}
            >
              <Text style={[styles.statValue, { color: theme.colors.text }]}>{avgDisplay}</Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Moyenne {scoreFormat === 'percent' ? '(appuie pour /20)' : '(appuie pour %)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Choisir un thème</Text>
        <View style={styles.themesGrid}>
          {availableThemes.map((t) => {
            const questionCount = getQuestionsForTheme(t.id, contentLevel).length;
            const themeHistory = history.filter((h) => h.themeId === t.id);
            const lastScore = themeHistory[0];
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.themeCard, { backgroundColor: theme.colors.surface }]}
                onPress={() => setSelectedTheme(t.id)}
                activeOpacity={0.85}
              >
                <Text style={styles.themeIcon}>{t.icon}</Text>
                <Text style={[styles.themeLabel, { color: theme.colors.text }]}>{t.label}</Text>
                <Text style={[styles.themeDesc, { color: theme.colors.textSecondary }]}>
                  {questionCount} questions
                </Text>
                {lastScore && (
                  <Text style={[styles.lastScore, { color: theme.colors.primary }]}>
                    Dernier : {formatQuizScore(lastScore.score, lastScore.total, scoreFormat)}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {history.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Historique récent</Text>
            <View style={[styles.historyCard, { backgroundColor: theme.colors.surface }]}>
              {history.slice(0, 5).map((h) => (
                <View key={h.id} style={styles.historyRow}>
                  <Text style={[styles.historyTheme, { color: theme.colors.text }]}>{h.themeLabel}</Text>
                  <Text style={[styles.historyScore, { color: theme.colors.primary }]}>
                    {formatQuizScore(h.score, h.total, scoreFormat)}
                  </Text>
                  <Text style={[styles.historyDate, { color: theme.colors.textSecondary }]}>
                    {new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      {selectedTheme && (
        <QuizSessionModal
          themeId={selectedTheme}
          contentLevel={contentLevel}
          scoreFormat={scoreFormat}
          onClose={() => setSelectedTheme(null)}
          onComplete={loadHistory}
          theme={theme}
        />
      )}
    </SafeAreaView>
  );
}

interface QuizSessionModalProps {
  themeId: string;
  contentLevel: import('../data/contentLevels').ContentLevel;
  scoreFormat: QuizScoreFormat;
  onClose: () => void;
  onComplete: () => void;
  theme: ReturnType<typeof useTheme>['theme'];
}

function QuizSessionModal({ themeId, contentLevel, scoreFormat, onClose, onComplete, theme }: QuizSessionModalProps) {
  const navigation = useNavigation();
  const themeData = QUIZ_THEMES.find((t) => t.id === themeId);
  const questions = React.useMemo(
    () => getQuestionsForTheme(themeId, contentLevel),
    [themeId, contentLevel]
  );
  const [shuffled] = useState(() => [...questions].sort(() => Math.random() - 0.5));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [finished, setFinished] = useState(false);

  const styles = createStyles(theme);
  const q = shuffled[index];
  const isLast = index >= shuffled.length - 1;

  const handleSelect = (optIndex: number) => {
    if (showResult) return;
    setSelected(optIndex);
    setShowResult(true);
    if (optIndex === q.correctIndex) {
      hapticSuccess();
      setScore((s) => s + 1);
    } else hapticLight();
  };

  const handleNext = async () => {
    if (!isLast) {
      setIndex((i) => i + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setFinished(true);
      const { saveQuizSession, generateSessionId } = await import('../services/quizStorage');
      await saveQuizSession({
        id: generateSessionId(),
        themeId,
        themeLabel: themeData?.label ?? themeId,
        score,
        total: shuffled.length,
        date: new Date().toISOString(),
      });
      const { addCorrectAnswers, addStudyMinutes } = await import('../services/creatureStats');
      addCorrectAnswers(score).catch(() => {});
      addStudyMinutes(Math.ceil(shuffled.length / 2)).catch(() => {});
      onComplete();
    }
  };

  if (!themeData || shuffled.length === 0) {
    return (
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.questionText, { color: theme.colors.text }]}>Aucune question disponible pour ce thème.</Text>
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: theme.colors.primary }]} onPress={onClose}>
            <Text style={[styles.nextBtnText, { color: theme.colors.buttonText }]}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (finished) {
    const pct = shuffled.length > 0 ? Math.round((score / shuffled.length) * 100) : 0;
    const displayScore = formatQuizScore(score, shuffled.length, scoreFormat);
    return (
      <View style={styles.modalOverlay}>
        <View style={[styles.resultCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={styles.resultEmoji}>{pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}</Text>
          <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Quiz terminé !</Text>
          <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
            {displayScore}
          </Text>
          <TouchableOpacity
            style={[styles.resultBtn, { backgroundColor: theme.colors.primary }]}
            onPress={() => { onClose(); }}
          >
            <Text style={[styles.resultBtnText, { color: theme.colors.buttonText }]}>Fermer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.modalOverlay}>
      <View style={[styles.modalContent, { backgroundColor: theme.colors.background }]}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{themeData.label}</Text>
          <Text style={[styles.modalProgress, { color: theme.colors.textSecondary }]}>
            {index + 1}/{shuffled.length}
          </Text>
        </View>

        <Text style={[styles.questionText, { color: theme.colors.text }]}>{q.question}</Text>

        <TouchableOpacity
          style={[styles.askAiBtn, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}
          onPress={() => {
            hapticLight();
            (navigation as any).navigate('MedicalChat', {
              initialPrompt: `Explique-moi cette question de quiz : "${q.question}" (options : ${q.options.join(', ')})`,
            });
          }}
        >
          <Text style={[styles.askAiText, { color: theme.colors.primary }]}>🩺 Expliquer avec l'IA</Text>
        </TouchableOpacity>

        <View style={styles.optionsList}>
          {q.options.map((opt, i) => {
            const isCorrect = showResult && i === q.correctIndex;
            const isWrong = showResult && i === selected && i !== q.correctIndex;
            return (
              <TouchableOpacity
                key={i}
                style={[
                  styles.optionBtn,
                  { backgroundColor: theme.colors.surface },
                  isCorrect && styles.optionCorrect,
                  isWrong && styles.optionWrong,
                ]}
                onPress={() => handleSelect(i)}
                disabled={showResult}
              >
                <Text style={[styles.optionText, { color: theme.colors.text }]}>{opt}</Text>
                {showResult && i === q.correctIndex && <Text style={styles.optionCheck}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {q.explanation && showResult && (
          <Text style={[styles.explanation, { color: theme.colors.textSecondary }]}>
            {q.explanation}
          </Text>
        )}

        {showResult && (
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handleNext}
          >
            <Text style={[styles.nextBtnText, { color: theme.colors.buttonText }]}>
              {isLast ? 'Voir le score' : 'Suivant'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <Text style={[styles.closeText, { color: theme.colors.textSecondary }]}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 24 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 15, marginTop: 6 },
    pdfAiBtn: { marginTop: 12, borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, alignSelf: 'flex-start' },
    pdfAiBtnText: { fontSize: 13, fontWeight: '700' },
    statsCard: {
      padding: 20,
      borderRadius: 16,
      marginBottom: 24,
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 4 } }),
    },
    statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    statItem: { alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: 64 },
    statValue: { fontSize: 24, fontWeight: '700' },
    statLabel: { fontSize: 13, marginTop: 4, textAlign: 'center' },
    statDivider: { width: 1, height: 32 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
    themesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    themeCard: {
      width: '47%',
      padding: 20,
      borderRadius: 16,
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 4 } }),
    },
    themeIcon: { fontSize: 32, marginBottom: 8 },
    themeLabel: { fontSize: 16, fontWeight: '700' },
    themeDesc: { fontSize: 13, marginTop: 4 },
    lastScore: { fontSize: 12, marginTop: 8, fontWeight: '600' },
    historyCard: {
      padding: 16,
      borderRadius: 16,
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 }, android: { elevation: 4 } }),
    },
    historyRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border },
    historyTheme: { flex: 1, fontSize: 15, fontWeight: '600' },
    historyScore: { fontSize: 14, fontWeight: '700', marginRight: 12 },
    historyDate: { fontSize: 12 },
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: 24,
    },
    modalContent: {
      borderRadius: 20,
      padding: 24,
      maxHeight: '90%',
    },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: '700' },
    modalProgress: { fontSize: 14 },
    questionText: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
    askAiBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 20,
    },
    askAiText: { fontSize: 14, fontWeight: '600' },
    optionsList: { gap: 12 },
    optionBtn: {
      padding: 16,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    optionCorrect: { backgroundColor: 'rgba(34, 197, 94, 0.2)' },
    optionWrong: { backgroundColor: 'rgba(239, 68, 68, 0.2)' },
    optionText: { fontSize: 16, flex: 1 },
    optionCheck: { fontSize: 18, color: '#22C55E', fontWeight: '700' },
    explanation: { fontSize: 14, marginTop: 16, fontStyle: 'italic' },
    nextBtn: { marginTop: 24, padding: 16, borderRadius: 12, alignItems: 'center' },
    nextBtnText: { fontSize: 16, fontWeight: '700' },
    closeBtn: { marginTop: 12, alignItems: 'center' },
    closeText: { fontSize: 14 },
    resultCard: {
      padding: 32,
      borderRadius: 20,
      alignItems: 'center',
    },
    resultEmoji: { fontSize: 64, marginBottom: 16 },
    resultTitle: { fontSize: 22, fontWeight: '700' },
    resultScore: { fontSize: 28, fontWeight: '800', marginTop: 8 },
    resultBtn: { marginTop: 24, padding: 16, paddingHorizontal: 32, borderRadius: 12 },
    resultBtnText: { fontSize: 16, fontWeight: '700' },
  });
}
