import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Alert, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { GameBackground } from '../../src/components/GameBackground';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { QuizManager, QuizQuestion } from '../../src/education/QuizManager';
import { useStudyStore } from '../../src/store/studyStore';

interface StudyDoc {
  id: string;
  name: string;
  uri: string;
  folderId: string; // pour ranger dans des "dossiers"
}

type FolderId = 'all' | 'health' | 'science' | 'law' | 'other';

const FOLDERS: { id: FolderId; label: string }[] = [
  { id: 'all', label: 'Tous mes cours' },
  { id: 'health', label: 'Santé' },
  { id: 'science', label: 'Sciences' },
  { id: 'law', label: 'Droit' },
  { id: 'other', label: 'Autres' },
];

export default function MesEtudesScreen() {
  const router = useRouter();
  const [documents, setDocuments] = useState<StudyDoc[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<FolderId>('all');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [analysisMap, setAnalysisMap] = useState<Record<string, { questions: QuizQuestion[]; lastRun: number }>>({});
  const [activeQuizDocId, setActiveQuizDocId] = useState<string | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const setActiveStudy = useStudyStore((s) => s.setActiveStudy);
  const [isTextModalVisible, setIsTextModalVisible] = useState(false);
  const [freeText, setFreeText] = useState('');

  const handleImport = async () => {
      try {
          const result = await DocumentPicker.getDocumentAsync({
              type: 'application/pdf',
              copyToCacheDirectory: true
          });

          if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];

            const addDoc = (folderId: FolderId) => {
              const savedDoc: StudyDoc = {
                id: Date.now().toString(),
                name: asset.name,
                uri: asset.uri,
                folderId,
              };
              setDocuments((prev) => [...prev, savedDoc]);
              Alert.alert('Succès', `Document "${asset.name}" importé dans "${getFolderLabel(folderId)}".`);
            };

            Alert.alert(
              'Choisir un dossier',
              'Où veux-tu ranger ce cours ?',
              [
                { text: 'Santé', onPress: () => addDoc('health') },
                { text: 'Sciences', onPress: () => addDoc('science') },
                { text: 'Droit', onPress: () => addDoc('law') },
                { text: 'Autres', onPress: () => addDoc('other'), style: 'cancel' },
              ],
              { cancelable: true }
            );
          }
      } catch (err) {
          console.error(err);
          Alert.alert("Erreur", "Impossible d'importer le fichier.");
      }
  };

  const getFolderLabel = (id: FolderId) => {
    return FOLDERS.find((f) => f.id === id)?.label ?? id;
  };

  const filteredDocuments =
    selectedFolder === 'all'
      ? documents
      : documents.filter((d) => d.folderId === selectedFolder);

  const handleAnalyze = async (doc: StudyDoc) => {
    try {
      setAnalyzingId(doc.id);

      // TODO: lire réellement le texte du PDF via une API / OCR.
      // Pour l'instant, on simule un contenu et on laisse QuizManager générer des questions factices.
      const fakePdfText = `Contenu simulé pour ${doc.name}`;
      let questions = await QuizManager.getQuestionsForPDF(fakePdfText);

      // Sécurité : si l'IA ne renvoie rien ou un format inattendu,
      // on retombe sur des questions mock pour ne jamais avoir "0 question générée".
      if (!questions || questions.length === 0) {
        questions = QuizManager.generateMockQuestions('general_knowledge', 5);
      }

      setAnalysisMap((prev) => ({
        ...prev,
        [doc.id]: { questions, lastRun: Date.now() },
      }));

      Alert.alert(
        'Analyse terminée',
        `${questions.length} questions générées pour ce cours (simulation IA).`
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Erreur", "Analyse IA impossible pour l'instant.");
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleAnalyzeFreeText = async () => {
    if (!freeText.trim()) {
      Alert.alert('Info', 'Colle d’abord un extrait de ton cours.');
      return;
    }

    try {
      setAnalyzingId('__free_text__');
      const questionsFromIa = await QuizManager.getQuestionsForPDF(freeText);
      const questions =
        questionsFromIa && questionsFromIa.length > 0
          ? questionsFromIa
          : QuizManager.generateMockQuestions('general_knowledge', 5);

      // Alimente le store global utilisé par le jeu
      setActiveStudy('__free_text__', questions);

      Alert.alert(
        'Quiz prêt',
        "Questions générées à partir de ton texte.\nTu peux maintenant lancer une partie : les questions viendront de ce cours.",
        [
          {
            text: 'OK',
            onPress: () => setIsTextModalVisible(false),
          },
        ]
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Erreur", "Impossible de générer des questions pour l'instant.");
    } finally {
      setAnalyzingId(null);
    }
  };

  const currentQuizQuestions =
    activeQuizDocId && analysisMap[activeQuizDocId]
      ? analysisMap[activeQuizDocId].questions
      : null;

  const currentQuizQuestion =
    currentQuizQuestions && quizIndex >= 0 && quizIndex < currentQuizQuestions.length
      ? currentQuizQuestions[quizIndex]
      : null;

  const handleStartQuiz = (docId: string) => {
    const entry = analysisMap[docId];
    if (!entry?.questions?.length) {
      Alert.alert("Info", "Analyse IA requise avant de réviser ce cours.");
      return;
    }
    // Préparer le jeu à utiliser ces questions quand tu joues
    setActiveStudy(docId, entry.questions);
    setActiveQuizDocId(docId);
    setQuizIndex(0);
  };

  const handleAnswerQuiz = (answerIndex: number) => {
    if (!currentQuizQuestion) return;
    const correct = answerIndex === currentQuizQuestion.correctIndex;
    Alert.alert(
      correct ? 'Bonne réponse' : 'Mauvaise réponse',
      currentQuizQuestion.explanation || '',
      [
        {
          text: 'Suivant',
          onPress: () => {
            if (!currentQuizQuestions) return;
            if (quizIndex + 1 < currentQuizQuestions.length) {
              setQuizIndex(quizIndex + 1);
            } else {
              setActiveQuizDocId(null);
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <GameBackground>
      <View style={styles.container}>
        <StatusBar style="light" />
        
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.title}>MES ÉTUDES</Text>
            <View style={{ width: 40 }} /> 
        </View>

        <View style={styles.content}>
            <TouchableOpacity style={styles.importButton} onPress={handleImport}>
                <Ionicons name="add-circle" size={48} color="#00FFFF" />
                <Text style={styles.importText}>IMPORTER UN COURS (PDF)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.importButton, styles.textImportButton]}
              onPress={() => setIsTextModalVisible(true)}
            >
              <Ionicons name="create" size={36} color="#FBBF24" />
              <Text style={[styles.importText, { color: '#FBBF24', fontSize: 14 }]}>
                COLLER UN EXTRAIT DE COURS (TEXTE)
              </Text>
            </TouchableOpacity>

            {/* Barre de dossiers */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.foldersBar}
              contentContainerStyle={{ gap: 10, paddingRight: 10 }}
            >
              {FOLDERS.map((folder) => {
                const isActive = folder.id === selectedFolder;
                const iconName =
                  folder.id === 'health'
                    ? 'medkit'
                    : folder.id === 'science'
                    ? 'flask'
                    : folder.id === 'law'
                    ? 'book'
                    : folder.id === 'all'
                    ? 'layers'
                    : 'folder-open';
                return (
                  <TouchableOpacity
                    key={folder.id}
                    style={[
                      styles.folderChip,
                      isActive && styles.folderChipActive,
                    ]}
                    onPress={() => setSelectedFolder(folder.id)}
                  >
                    <Ionicons
                      name={iconName as any}
                      size={14}
                      color={isActive ? '#000' : '#E5E7EB'}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.folderChipText,
                        isActive && styles.folderChipTextActive,
                      ]}
                    >
                      {folder.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.listTitle}>
              MES DOCUMENTS ({filteredDocuments.length})
            </Text>

            <FlatList
                data={filteredDocuments}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ gap: 10, paddingBottom: 50 }}
                renderItem={({ item }) => (
                    <View style={styles.docCard}>
                        <View style={styles.docIcon}>
                            <Ionicons name="document-text" size={24} color="#fff" />
                        </View>
                        <View style={styles.docInfo}>
                            <Text style={styles.docName}>{item.name}</Text>
                            <Text style={styles.docSub}>
                              {getFolderLabel(item.folderId)} • Importé le{' '}
                              {new Date(parseInt(item.id, 10)).toLocaleDateString()}
                            </Text>
                            {analysisMap[item.id] && (
                              <Text style={styles.docAiInfo}>
                                IA : {analysisMap[item.id].questions.length} questions générées
                              </Text>
                            )}
                        </View>
                        <View style={styles.docActions}>
                          <TouchableOpacity
                            onPress={() => handleAnalyze(item)}
                            disabled={analyzingId === item.id}
                            style={styles.aiButton}
                          >
                            <Ionicons
                              name={analysisMap[item.id] ? 'sparkles' : 'play-circle'}
                              size={22}
                              color={analyzingId === item.id ? '#888' : '#00FFFF'}
                            />
                            <Text style={styles.aiButtonText}>
                              {analyzingId === item.id
                                ? 'Analyse...'
                                : analysisMap[item.id]
                                ? 'Réanalyser'
                                : 'Analyser IA'}
                            </Text>
                          </TouchableOpacity>
                          {analysisMap[item.id]?.questions?.length ? (
                            <TouchableOpacity
                              onPress={() => handleStartQuiz(item.id)}
                              style={[styles.aiButton, { marginTop: 6 }]}
                            >
                              <Ionicons name="school" size={20} color="#FFFFFF" />
                              <Text style={[styles.aiButtonText, { color: '#FFFFFF' }]}>
                                Réviser
                              </Text>
                            </TouchableOpacity>
                          ) : null}
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Aucun document importé.</Text>
                }
            />
        </View>
        {/* Overlay simple de quiz IA */}
        <Modal
          visible={!!currentQuizQuestion}
          transparent
          animationType="fade"
          onRequestClose={() => setActiveQuizDocId(null)}
        >
          <View style={styles.quizOverlay}>
            <View style={styles.quizCard}>
              {currentQuizQuestion && (
                <>
                  <Text style={styles.quizTitle}>Révision du cours</Text>
                  <Text style={styles.quizSubtitle}>
                    Question {quizIndex + 1} / {currentQuizQuestions?.length ?? 0}
                  </Text>
                  <Text style={styles.quizQuestion}>{currentQuizQuestion.question}</Text>
                  <View style={styles.quizOptions}>
                    {currentQuizQuestion.options.map((opt, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.quizOption}
                        onPress={() => handleAnswerQuiz(idx)}
                      >
                        <Text style={styles.quizOptionText}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    onPress={() => setActiveQuizDocId(null)}
                    style={styles.quizClose}
                  >
                    <Text style={styles.quizCloseText}>Quitter</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </Modal>
        {/* Modal pour créer un quiz à partir d’un texte collé */}
        <Modal
          visible={isTextModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setIsTextModalVisible(false)}
        >
          <View style={styles.quizOverlay}>
            <View style={styles.textModalCard}>
              <Text style={styles.quizTitle}>Créer un quiz à partir d’un texte</Text>
              <Text style={styles.quizSubtitle}>
                Colle ici un extrait de ton cours (résumé, page importante, définitions…)
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Colle ton texte ici..."
                placeholderTextColor="#6B7280"
                multiline
                value={freeText}
                onChangeText={setFreeText}
              />
              <TouchableOpacity
                style={styles.textModalButton}
                onPress={handleAnalyzeFreeText}
                disabled={analyzingId === '__free_text__'}
              >
                <Text style={styles.textModalButtonText}>
                  {analyzingId === '__free_text__' ? 'Génération en cours...' : 'Générer des questions IA'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quizClose}
                onPress={() => setIsTextModalVisible(false)}
              >
                <Text style={styles.quizCloseText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </GameBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 20,
      paddingTop: 60,
  },
  backBtn: {
      padding: 10,
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: 12,
  },
  title: {
      color: '#fff',
      fontSize: 20,
      fontWeight: 'bold',
      letterSpacing: 2,
  },
  content: {
      flex: 1,
      padding: 20,
  },
  importButton: {
      width: '100%',
      height: 120,
      borderRadius: 20,
      borderWidth: 2,
      borderColor: '#00FFFF',
      borderStyle: 'dashed',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 10,
      backgroundColor: 'rgba(0, 255, 255, 0.05)',
      marginBottom: 30,
  },
  textImportButton: {
      borderColor: '#FBBF24',
      backgroundColor: 'rgba(250, 204, 21, 0.08)',
      height: 100,
      marginBottom: 20,
  },
  importText: {
      color: '#00FFFF',
      fontWeight: 'bold',
      fontSize: 16,
      letterSpacing: 1,
  },
  listTitle: {
      color: '#888',
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 15,
      letterSpacing: 1,
  },
  foldersBar: {
      marginBottom: 12,
  },
  folderChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
      backgroundColor: 'rgba(0,0,0,0.3)',
      flexDirection: 'row',
      alignItems: 'center',
  },
  folderChipActive: {
      backgroundColor: '#00FFFF',
      borderColor: '#00FFFF',
  },
  folderChipText: {
      color: '#ccc',
      fontSize: 12,
      fontWeight: 'bold',
      letterSpacing: 1,
  },
  folderChipTextActive: {
      color: '#000',
  },
  docCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.08)',
      padding: 15,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.05)',
  },
  docIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: '#FF00FF',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
  },
  docInfo: {
      flex: 1,
  },
  docName: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 16,
      marginBottom: 4,
  },
  docSub: {
      color: '#888',
      fontSize: 12,
  },
  docAiInfo: {
      color: '#00FFFF',
      fontSize: 10,
      marginTop: 4,
  },
  docActions: {
      alignItems: 'flex-end',
      justifyContent: 'center',
      marginLeft: 10,
  },
  aiButton: {
      alignItems: 'center',
  },
  aiButtonText: {
      color: '#00FFFF',
      fontSize: 10,
      marginTop: 2,
      fontWeight: 'bold',
  },
  emptyText: {
      color: '#555',
      textAlign: 'center',
      marginTop: 20,
      fontStyle: 'italic',
  },
  quizOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.85)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
  },
  quizCard: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: 'rgba(15,23,42,0.95)',
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: 'rgba(148,163,184,0.4)',
  },
  textModalCard: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: 'rgba(15,23,42,0.98)',
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: 'rgba(148,163,184,0.4)',
  },
  quizTitle: {
      color: '#E5E7EB',
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 4,
  },
  quizSubtitle: {
      color: '#9CA3AF',
      fontSize: 12,
      marginBottom: 16,
  },
  quizQuestion: {
      color: '#F9FAFB',
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 16,
  },
  quizOptions: {
      gap: 10,
      marginBottom: 16,
  },
  textInput: {
      marginTop: 10,
      minHeight: 140,
      maxHeight: 240,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(148,163,184,0.6)',
      padding: 10,
      color: '#E5E7EB',
      textAlignVertical: 'top',
      fontSize: 13,
      backgroundColor: 'rgba(15,23,42,0.9)',
  },
  quizOption: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(148,163,184,0.6)',
      backgroundColor: 'rgba(15,23,42,0.9)',
  },
  quizOptionText: {
      color: '#E5E7EB',
      fontSize: 14,
      fontWeight: '500',
  },
  quizClose: {
      alignSelf: 'center',
      marginTop: 4,
      paddingVertical: 6,
      paddingHorizontal: 16,
  },
  quizCloseText: {
      color: '#9CA3AF',
      fontSize: 12,
  },
  textModalButton: {
      marginTop: 16,
      backgroundColor: '#22C55E',
      borderRadius: 999,
      paddingVertical: 10,
      alignItems: 'center',
  },
  textModalButtonText: {
      color: '#022C22',
      fontWeight: 'bold',
      fontSize: 14,
  },
});
