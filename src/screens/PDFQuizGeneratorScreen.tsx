import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { loadDocumentsRoot, type DocumentFolder, type DocumentItem } from '../services/documentStorage';
import { generateQuizFromPdfContext, type GeneratedQuizQuestion } from '../services/pdfQuizGenerator';

function collectPdfDocs(folder: DocumentFolder): DocumentItem[] {
  const docs = folder.documents.filter((d) => !!d.content?.pdfUri);
  for (const child of folder.children) docs.push(...collectPdfDocs(child));
  return docs;
}

function getDocumentContext(doc: DocumentItem): string {
  const blocks = doc.content?.blocks ?? [];
  const blockText = blocks
    .map((b) => [b.text, ...(b.items ?? [])].filter(Boolean).join(' '))
    .join('\n')
    .trim();
  return `${doc.name}\n${blockText}`.slice(0, 7000);
}

export function PDFQuizGeneratorScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingDocs(true);
      try {
        const root = await loadDocumentsRoot();
        if (!mounted) return;
        setDocs(collectPdfDocs(root));
      } finally {
        if (mounted) setLoadingDocs(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const selectedDoc = useMemo(() => docs.find((d) => d.id === selectedDocId) ?? null, [docs, selectedDocId]);
  const current = questions[index];
  const finished = questions.length > 0 && index >= questions.length;

  const startGeneratedQuiz = async () => {
    if (!selectedDoc) return;
    setGenerating(true);
    try {
      const generated = await generateQuizFromPdfContext({
        documentName: selectedDoc.name,
        extractedContext: getDocumentContext(selectedDoc),
        questionCount: 10,
      });
      setQuestions(generated);
      setIndex(0);
      setScore(0);
      setSelected(null);
      setShowResult(false);
    } finally {
      setGenerating(false);
    }
  };

  const pick = (i: number) => {
    if (!current || showResult) return;
    setSelected(i);
    setShowResult(true);
    if (i === current.correctIndex) setScore((s) => s + 1);
  };

  const next = () => {
    setShowResult(false);
    setSelected(null);
    setIndex((i) => i + 1);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Quiz via PDF + IA</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Sélectionne un PDF, génération IA, puis quiz immédiat.
        </Text>

        {loadingDocs ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.docList}>
            {docs.map((d) => (
              <TouchableOpacity
                key={d.id}
                style={[styles.docItem, { backgroundColor: theme.colors.surface }, selectedDocId === d.id && { borderColor: theme.colors.primary, borderWidth: 2 }]}
                onPress={() => setSelectedDocId(d.id)}
              >
                <Text style={[styles.docName, { color: theme.colors.text }]} numberOfLines={1}>
                  {d.name}
                </Text>
                <Text style={[styles.docHint, { color: theme.colors.textSecondary }]}>PDF prêt</Text>
              </TouchableOpacity>
            ))}
            {docs.length === 0 && <Text style={{ color: theme.colors.textSecondary }}>Aucun document PDF trouvé.</Text>}
          </View>
        )}

        <TouchableOpacity
          style={[styles.generateBtn, { backgroundColor: theme.colors.primary, opacity: selectedDoc ? 1 : 0.5 }]}
          disabled={!selectedDoc || generating}
          onPress={startGeneratedQuiz}
        >
          <Text style={styles.generateBtnText}>{generating ? 'Génération...' : 'Générer le quiz IA'}</Text>
        </TouchableOpacity>

        {!!questions.length && !finished && current && (
          <View style={[styles.quizCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.progress, { color: theme.colors.textSecondary }]}>
              {index + 1}/{questions.length}
            </Text>
            <Text style={[styles.question, { color: theme.colors.text }]}>{current.question}</Text>
            <View style={{ gap: 10 }}>
              {current.options.map((opt, i) => {
                const isCorrect = showResult && i === current.correctIndex;
                const isWrong = showResult && selected === i && i !== current.correctIndex;
                return (
                  <TouchableOpacity
                    key={i}
                    onPress={() => pick(i)}
                    disabled={showResult}
                    style={[
                      styles.option,
                      { backgroundColor: theme.colors.background },
                      isCorrect && { borderColor: '#22C55E', borderWidth: 2 },
                      isWrong && { borderColor: '#EF4444', borderWidth: 2 },
                    ]}
                  >
                    <Text style={{ color: theme.colors.text }}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {showResult && (
              <>
                {!!current.explanation && <Text style={[styles.explain, { color: theme.colors.textSecondary }]}>{current.explanation}</Text>}
                <TouchableOpacity style={[styles.nextBtn, { backgroundColor: theme.colors.primary }]} onPress={next}>
                  <Text style={{ color: theme.colors.buttonText, fontWeight: '700' }}>Suivant</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        {finished && (
          <View style={[styles.resultCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.resultTitle, { color: theme.colors.text }]}>Quiz terminé</Text>
            <Text style={[styles.resultScore, { color: theme.colors.primary }]}>
              {score}/{questions.length}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { marginTop: 6, marginBottom: 16 },
    docList: { gap: 10, marginBottom: 16 },
    docItem: { borderRadius: 12, padding: 14 },
    docName: { fontSize: 15, fontWeight: '600' },
    docHint: { fontSize: 12, marginTop: 2 },
    generateBtn: { borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 18 },
    generateBtnText: { color: '#fff', fontWeight: '700' },
    quizCard: { borderRadius: 16, padding: 16 },
    progress: { fontSize: 12, marginBottom: 8 },
    question: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
    option: { borderRadius: 10, padding: 12 },
    explain: { marginTop: 12, fontSize: 13, fontStyle: 'italic' },
    nextBtn: { marginTop: 14, borderRadius: 10, padding: 12, alignItems: 'center' },
    resultCard: { marginTop: 16, borderRadius: 16, padding: 16, alignItems: 'center' },
    resultTitle: { fontSize: 20, fontWeight: '700' },
    resultScore: { fontSize: 28, fontWeight: '800', marginTop: 8 },
  });
}
