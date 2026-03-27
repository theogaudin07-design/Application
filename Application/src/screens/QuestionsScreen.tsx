/**
 * Questions personnalisées pour Brain Blast Révision
 * Créer, modifier, supprimer des questions utilisées dans le jeu
 */
import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import {
  loadCustomQuestions,
  createQuestion,
  createQuestionsBatch,
  updateQuestion,
  deleteQuestion,
  type CustomQuestion,
} from '../services/questionStorage';
import { loadDocumentsRoot } from '../services/documentStorage';
import type { DocumentItem } from '../services/documentStorage';
import { extractTextFromDocumentForAI } from '../games/blockblast/services/blockblastQuestions';
import { generateQuestionsFromTextAI } from '../services/questionGenerationAI';

export function QuestionsScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [questions, setQuestions] = useState<CustomQuestion[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formQuestion, setFormQuestion] = useState('');
  const [formOptions, setFormOptions] = useState(['', '']);
  const [formCorrectIndex, setFormCorrectIndex] = useState(0);
  const [formExplanation, setFormExplanation] = useState('');
  const [showAIModal, setShowAIModal] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  const load = useCallback(async () => {
    const q = await loadCustomQuestions();
    setQuestions(q);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadDocumentsForAI = useCallback(async () => {
    const root = await loadDocumentsRoot();
    const flat: DocumentItem[] = [];
    const collect = (f: typeof root) => {
      flat.push(...f.documents);
      f.children.forEach(collect);
    };
    collect(root);
    setDocuments(flat);
  }, []);

  const handleGenerateFromDocument = async (doc: DocumentItem) => {
    const hasContent = doc.content?.pdfUri || (doc.content?.blocks?.length ?? 0) > 0;
    if (!hasContent) {
      Alert.alert('Document vide', 'Ce document n\'a pas de contenu (PDF ou texte) à analyser.');
      return;
    }
    if (!process.env.EXPO_PUBLIC_OPENAI_API_KEY) {
      Alert.alert(
        'Clé API requise',
        'Configure EXPO_PUBLIC_OPENAI_API_KEY dans ton .env pour utiliser la génération IA.'
      );
      return;
    }
    setAiLoading(true);
    try {
      const text = await extractTextFromDocumentForAI(doc);
      if (!text || text.length < 100) {
        Alert.alert('Contenu insuffisant', 'Le document ne contient pas assez de texte (min. 100 caractères).');
        setAiLoading(false);
        return;
      }
      const generated = await generateQuestionsFromTextAI(text, doc.name);
      if (generated.length === 0) {
        Alert.alert('Aucune question', 'L\'IA n\'a pas pu générer de questions. Vérifie le contenu du document.');
        setAiLoading(false);
        return;
      }
      await createQuestionsBatch(generated);
      setShowAIModal(false);
      load();
      Alert.alert('Succès', `${generated.length} question(s) générée(s) et ajoutée(s) !`);
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de générer les questions. Réessaie.');
    } finally {
      setAiLoading(false);
    }
  };

  const resetForm = () => {
    setFormQuestion('');
    setFormOptions(['', '']);
    setFormCorrectIndex(0);
    setFormExplanation('');
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (q: CustomQuestion) => {
    setFormQuestion(q.question);
    setFormOptions([...q.options]);
    setFormCorrectIndex(q.correctIndex);
    setFormExplanation(q.explanation);
    setEditingId(q.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    const opts = formOptions.filter((o) => o.trim());
    if (!formQuestion.trim() || opts.length < 2) {
      Alert.alert('Erreur', 'La question et au moins 2 réponses sont requises.');
      return;
    }
    try {
      if (editingId) {
        await updateQuestion(editingId, {
          question: formQuestion.trim(),
          options: opts,
          correctIndex: Math.min(formCorrectIndex, opts.length - 1),
          explanation: formExplanation.trim() || 'Bonne réponse !',
        });
      } else {
        await createQuestion(
          formQuestion.trim(),
          opts,
          Math.min(formCorrectIndex, opts.length - 1),
          formExplanation.trim() || 'Bonne réponse !'
        );
      }
      setShowForm(false);
      resetForm();
      load();
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder.');
    }
  };

  const handleDelete = (q: CustomQuestion) => {
    Alert.alert('Supprimer', `Supprimer cette question ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          await deleteQuestion(q.id);
          load();
        },
      },
    ]);
  };

  const addOption = () => {
    if (formOptions.length < 5) setFormOptions([...formOptions, '']);
  };

  const removeOption = (idx: number) => {
    if (formOptions.length > 2) {
      const next = formOptions.filter((_, i) => i !== idx);
      setFormOptions(next);
      if (formCorrectIndex >= next.length) setFormCorrectIndex(next.length - 1);
    }
  };

  const updateOption = (idx: number, value: string) => {
    const next = [...formOptions];
    next[idx] = value;
    setFormOptions(next);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Questions personnalisées</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Utilisées dans Brain Blast Révision
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.aiCard, { backgroundColor: theme.colors.primary + '18', borderColor: theme.colors.primary + '50' }]}
        onPress={() => {
          setShowAIModal(true);
          loadDocumentsForAI();
        }}
        disabled={aiLoading}
      >
        <Text style={styles.aiIcon}>🤖</Text>
        <View style={styles.aiContent}>
          <Text style={[styles.aiTitle, { color: theme.colors.text }]}>Générer avec l'IA</Text>
          <Text style={[styles.aiDesc, { color: theme.colors.textSecondary }]}>
            Scanne un PDF ou document → 5–10 QCM avec 5 réponses
          </Text>
        </View>
        <Text style={[styles.aiArrow, { color: theme.colors.primary }]}>→</Text>
      </TouchableOpacity>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {questions.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>❓</Text>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              Aucune question. Appuie sur + Question pour en créer.
            </Text>
          </View>
        ) : (
          questions.map((q) => (
            <TouchableOpacity
              key={q.id}
              style={[styles.card, { backgroundColor: theme.colors.surface }]}
              onPress={() => openEdit(q)}
              onLongPress={() => handleDelete(q)}
              activeOpacity={0.8}
            >
              <Text style={[styles.cardQuestion, { color: theme.colors.text }]} numberOfLines={2}>
                {q.question}
              </Text>
              <View style={styles.cardMeta}>
                <Text style={[styles.cardCorrect, { color: theme.colors.primary }]}>
                  ✓ {q.options[q.correctIndex]}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={styles.fabRow}>
        <TouchableOpacity style={[styles.fab, { backgroundColor: theme.colors.primary }]} onPress={openCreate}>
          <Text style={styles.fabText}>+ Question</Text>
        </TouchableOpacity>
      </View>

      {/* Modal choix document pour IA */}
      <Modal visible={showAIModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              Générer des questions depuis un document
            </Text>
            <Text style={[styles.aiHint, { color: theme.colors.textSecondary }]}>
              Choisis un document (PDF ou avec du texte). L'IA génère des QCM à 5 réponses.
            </Text>
            {aiLoading ? (
              <View style={styles.aiLoading}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={[styles.aiLoadingText, { color: theme.colors.textSecondary }]}>
                  Extraction + génération en cours…
                </Text>
              </View>
            ) : (
              <ScrollView style={styles.docList} showsVerticalScrollIndicator={false}>
                {documents.length === 0 ? (
                  <Text style={[styles.emptyDoc, { color: theme.colors.textSecondary }]}>
                    Aucun document. Crée-en un dans Créer.
                  </Text>
                ) : (
                  documents.map((doc) => {
                    const hasPdf = !!doc.content?.pdfUri;
                    const hasBlocks = (doc.content?.blocks?.length ?? 0) > 0;
                    const canUse = hasPdf || hasBlocks;
                    return (
                      <TouchableOpacity
                        key={doc.id}
                        style={[
                          styles.docItem,
                          { backgroundColor: theme.colors.surfaceMuted || theme.colors.surface },
                          !canUse && styles.docItemDisabled,
                        ]}
                        onPress={() => canUse && handleGenerateFromDocument(doc)}
                        disabled={!canUse}
                      >
                        <Text style={styles.docIcon}>{hasPdf ? '📄' : '📝'}</Text>
                        <Text style={[styles.docName, { color: theme.colors.text }]} numberOfLines={1}>
                          {doc.name}
                        </Text>
                        {!canUse && (
                          <Text style={[styles.docBadge, { color: theme.colors.textMuted }]}>vide</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            )}
            <TouchableOpacity
              style={styles.modalBtn}
              onPress={() => !aiLoading && setShowAIModal(false)}
            >
              <Text style={{ color: theme.colors.textSecondary }}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal formulaire */}
      <Modal visible={showForm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              {editingId ? 'Modifier la question' : 'Nouvelle question'}
            </Text>

            <Text style={[styles.label, { color: theme.colors.text }]}>Question</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: Quel est le principe actif du Doliprane ?"
              placeholderTextColor={theme.colors.textMuted}
              value={formQuestion}
              onChangeText={setFormQuestion}
              multiline
            />

            <Text style={[styles.label, { color: theme.colors.text }]}>Réponses</Text>
            {formOptions.map((opt, idx) => (
              <View key={idx} style={styles.optionRow}>
                <View style={styles.optionCorrect}>
                  <Text style={[styles.optionLabel, { color: theme.colors.textSecondary }]}>
                    Réponse {idx + 1}
                  </Text>
                  <View style={styles.correctToggle}>
                    <Text style={[styles.correctLabel, { color: theme.colors.textSecondary }]}>
                      Correcte
                    </Text>
                    <Switch
                      value={formCorrectIndex === idx}
                      onValueChange={(v) => {
                        if (v) setFormCorrectIndex(idx);
                      }}
                      trackColor={{ false: theme.colors.border, true: theme.colors.primary + '80' }}
                      thumbColor={formCorrectIndex === idx ? theme.colors.primary : '#f4f3f4'}
                    />
                  </View>
                </View>
                <View style={styles.optionInputRow}>
                  <TextInput
                    style={[
                      styles.optionInput,
                      { color: theme.colors.text, borderColor: theme.colors.border },
                      formCorrectIndex === idx && { borderColor: theme.colors.primary, borderWidth: 2 },
                    ]}
                    placeholder={`Réponse ${idx + 1}`}
                    placeholderTextColor={theme.colors.textMuted}
                    value={opt}
                    onChangeText={(v) => updateOption(idx, v)}
                  />
                  {formOptions.length > 2 && (
                    <TouchableOpacity onPress={() => removeOption(idx)} style={styles.removeBtn}>
                      <Text style={{ color: theme.colors.error, fontSize: 18 }}>✕</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
            {formOptions.length < 5 && (
              <TouchableOpacity
                style={[styles.addOptionBtn, { borderColor: theme.colors.primary }]}
                onPress={addOption}
              >
                <Text style={[styles.addOptionText, { color: theme.colors.primary }]}>+ Ajouter une réponse</Text>
              </TouchableOpacity>
            )}

            <Text style={[styles.label, { color: theme.colors.text }]}>Explication (optionnel)</Text>
            <TextInput
              style={[styles.input, styles.inputSmall, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: Le paracétamol est l'antalgique de référence."
              placeholderTextColor={theme.colors.textMuted}
              value={formExplanation}
              onChangeText={setFormExplanation}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => { setShowForm(false); resetForm(); }}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>
                  {editingId ? 'Enregistrer' : 'Créer'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 14, marginTop: 4 },
    aiCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 16,
      marginBottom: 12,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
    },
    aiIcon: { fontSize: 28, marginRight: 14 },
    aiContent: { flex: 1 },
    aiTitle: { fontSize: 16, fontWeight: '700' },
    aiDesc: { fontSize: 13, marginTop: 2 },
    aiArrow: { fontSize: 20, fontWeight: '600' },
    list: { flex: 1 },
    listContent: { padding: 16, paddingBottom: 100 },
    empty: { alignItems: 'center', paddingVertical: 48 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 15, textAlign: 'center' },
    card: {
      padding: 16,
      borderRadius: 14,
      marginBottom: 10,
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
        android: { elevation: 3 },
      }),
    },
    cardQuestion: { fontSize: 16, fontWeight: '600' },
    cardMeta: { marginTop: 8 },
    cardCorrect: { fontSize: 13 },
    fabRow: {
      position: 'absolute',
      bottom: 24,
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    fab: {
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 14,
    },
    fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    aiHint: { fontSize: 13, marginBottom: 16 },
    aiLoading: { alignItems: 'center', paddingVertical: 32 },
    aiLoadingText: { marginTop: 12, fontSize: 14 },
    docList: { maxHeight: 280, marginBottom: 16 },
    emptyDoc: { textAlign: 'center', paddingVertical: 24 },
    docItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 14,
      borderRadius: 12,
      marginBottom: 8,
    },
    docItemDisabled: { opacity: 0.5 },
    docIcon: { fontSize: 24, marginRight: 12 },
    docName: { flex: 1, fontSize: 15, fontWeight: '600' },
    docBadge: { fontSize: 11 },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalBox: {
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      maxHeight: '90%',
    },
    modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    input: {
      borderWidth: 1,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      marginBottom: 16,
      minHeight: 60,
    },
    inputSmall: { minHeight: 44 },
    optionRow: { marginBottom: 12 },
    optionCorrect: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    optionLabel: { fontSize: 12 },
    correctToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    correctLabel: { fontSize: 12 },
    optionInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    optionInput: { flex: 1, borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15 },
    removeBtn: { padding: 8 },
    addOptionBtn: {
      borderWidth: 2,
      borderStyle: 'dashed',
      borderRadius: 10,
      padding: 12,
      alignItems: 'center',
      marginBottom: 16,
    },
    addOptionText: { fontSize: 14, fontWeight: '600' },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 20 },
    modalBtn: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12 },
    modalBtnText: { fontWeight: '600' },
  });
}
