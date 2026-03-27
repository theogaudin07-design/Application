/**
 * Flashcards - Interface qualitative avec animation de retournement
 * Création de decks personnalisés avec option IA
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CloseButton } from '../components/CloseButton';
import { PressableScale } from '../components/PressableScale';
import { useTheme } from '../contexts/ThemeContext';
import { FlashcardFlipCard } from '../components/FlashcardFlipCard';
import { Button } from '../components/Button';
import { DEFAULT_DECKS, Flashcard, FlashcardDeck } from '../data/flashcardDecks';
import {
  useSpacedRepetition,
  CardReviewState,
  isFSRSFormat,
  isEmptyState,
} from '../hooks/useSpacedRepetition';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadCustomDecks,
  saveCustomDecks,
  generateId,
  shareDeck,
  parseImportedDeck,
} from '../services/flashcardStorage';
import {
  loadFlashcardFolders,
  createFlashcardFolder,
  deleteFlashcardFolder,
  getBreadcrumbPath,
  type FlashcardFolder,
} from '../services/flashcardFolderStorage';
import { generateFlashcardsWithAI } from '../services/flashcardAI';
import { addCorrectAnswers, addStudyMinutes, addSandwich } from '../services/creatureStats';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { hapticSuccess, hapticLight } from '../utils/haptics';
import { useNavigation } from '@react-navigation/native';
import { formatInterval } from '../hooks/useSpacedRepetition';

const STORAGE_KEY = '@flashcard_reviews';

/** Stats de maîtrise pour un deck : non vues, pas du tout, moyen, maîtrisées */
function computeDeckMasteryStats(
  cards: Flashcard[],
  reviews: Record<string, CardReviewState>
): { total: number; notSeen: number; again: number; hard: number; mastered: number } {
  let notSeen = 0;
  let again = 0;
  let hard = 0;
  let mastered = 0;
  for (const card of cards) {
    const state = reviews[card.id];
    if (!state || !isFSRSFormat(state) || isEmptyState(state)) {
      notSeen++;
    } else {
      const r = state.lastRating ?? 0;
      if (r <= 1) again++;
      else if (r === 2) hard++;
      else mastered++;
    }
  }
  return { total: cards.length, notSeen, again, hard, mastered };
}

function findFolder(root: FlashcardFolder, id: string): FlashcardFolder | null {
  if (root.id === id) return root;
  for (const c of root.children) {
    const f = findFolder(c, id);
    if (f) return f;
  }
  return null;
}

export function FlashcardsScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [foldersRoot, setFoldersRoot] = useState<FlashcardFolder | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);
  const [sessionVisible, setSessionVisible] = useState(false);
  const [deckDetailVisible, setDeckDetailVisible] = useState(false);
  const [selectedDeckForDetail, setSelectedDeckForDetail] = useState<FlashcardDeck | null>(null);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editDeckModalVisible, setEditDeckModalVisible] = useState(false);
  const [deckToEdit, setDeckToEdit] = useState<FlashcardDeck | null>(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [reviews, setReviews] = useState<Record<string, CardReviewState>>({});

  const { getNextCard, recordReview, getCardState, getCardStats, getPreviewIntervals } = useSpacedRepetition<CardReviewState>();

  const loadDecks = useCallback(async () => {
    const custom = await loadCustomDecks();
    setDecks([...DEFAULT_DECKS, ...custom]);
  }, []);

  const loadFolders = useCallback(async () => {
    const root = await loadFlashcardFolders();
    setFoldersRoot(root);
  }, []);

  useEffect(() => {
    loadDecks();
    loadFolders();
  }, [loadDecks, loadFolders]);

  const currentFolder = foldersRoot ? findFolder(foldersRoot, currentFolderId) : null;
  const path = foldersRoot ? getBreadcrumbPath(foldersRoot, currentFolderId) : [];

  const decksInFolder = decks.filter((d) => {
    if (d.id.startsWith('custom-')) {
      const folderId = d.folderId ?? 'root';
      return folderId === currentFolderId;
    }
    return currentFolderId === 'root';
  });

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    await createFlashcardFolder(currentFolderId, newFolderName.trim());
    setNewFolderName('');
    setShowNewFolder(false);
    loadFolders();
  };

  const loadReviews = useCallback(async (): Promise<Record<string, CardReviewState>> => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, []);

  useEffect(() => {
    loadReviews().then(setReviews);
  }, [deckDetailVisible, sessionVisible, loadReviews]);

  const saveReviews = async (reviews: Record<string, CardReviewState>) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
  };

  const openDeckDetail = (deck: FlashcardDeck) => {
    setSelectedDeckForDetail(deck);
    setDeckDetailVisible(true);
  };

  const startSession = (deck: FlashcardDeck) => {
    setSelectedDeck(deck);
    setDeckDetailVisible(false);
    setSessionVisible(true);
  };

  const handleDeckUpdated = useCallback(async (updated: FlashcardDeck) => {
    setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setSelectedDeckForDetail((prev) => (prev?.id === updated.id ? updated : prev));
    setEditDeckModalVisible(false);
    setDeckToEdit(null);
  }, []);

  const handleDeckUpdatedFromDetail = useCallback(async (updated: FlashcardDeck) => {
    setDecks((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    setSelectedDeckForDetail((prev) => (prev?.id === updated.id ? updated : prev));
    if (isCustomDeck(updated)) {
      const custom = await loadCustomDecks();
      await saveCustomDecks(custom.map((d) => (d.id === updated.id ? updated : d)));
    }
  }, []);

  const handleDeckCreated = useCallback((deck: FlashcardDeck) => {
    setDecks((prev) => [...prev, deck]);
    setCreateModalVisible(false);
  }, []);

  const handleDeleteFolder = (folder: FlashcardFolder) => {
    Alert.alert(
      'Supprimer le dossier',
      `Supprimer "${folder.name}" ? (Les decks restent à la racine)`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: async () => {
          await deleteFlashcardFolder(folder.id);
          if (currentFolderId === folder.id) setCurrentFolderId('root');
          loadFolders();
        }},
      ]
    );
  };

  const handleDeckDeleted = useCallback(async (deckId: string) => {
    if (deckId.startsWith('custom-')) {
      const custom = await loadCustomDecks();
      const next = custom.filter((d) => d.id !== deckId);
      await saveCustomDecks(next);
      setDecks((prev) => prev.filter((d) => d.id !== deckId));
    }
  }, []);

  const isCustomDeck = (deck: FlashcardDeck) => deck.id.startsWith('custom-');

  const handleImportDeck = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const uri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      const imported = parseImportedDeck(content);
      if (!imported) {
        Alert.alert('Import échoué', 'Le fichier n\'est pas un deck valide.');
        return;
      }
      imported.folderId = currentFolderId === 'root' ? null : currentFolderId;
      const custom = await loadCustomDecks();
      await saveCustomDecks([...custom, imported]);
      setDecks((prev) => [...prev, imported]);
      hapticSuccess();
      Alert.alert('Deck importé', `"${imported.title}" (${imported.cards.length} cartes) a été ajouté.`);
    } catch (e) {
      Alert.alert('Import échoué', 'Impossible de lire le fichier.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.breadcrumb} contentContainerStyle={styles.breadcrumbContent}>
      <TouchableOpacity onPress={() => setCurrentFolderId('root')}>
        <Text style={[styles.breadcrumbText, { color: theme.colors.primary }]}>📁 Racine</Text>
      </TouchableOpacity>
      {path.map((f) => (
        <View key={f.id} style={styles.breadcrumbRow}>
          <Text style={[styles.breadcrumbSep, { color: theme.colors.textSecondary }]}> › </Text>
          <TouchableOpacity onPress={() => setCurrentFolderId(f.id)}>
            <Text style={[styles.breadcrumbText, { color: theme.colors.text }]}>{f.name}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>

    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>📚 Flashcards</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Répétition espacée (FSRS) • Dossiers pour organiser
          </Text>
        </View>
      </View>

      {currentFolder?.children.map((f) => (
        <TouchableOpacity
          key={f.id}
          style={[styles.folderCard, { backgroundColor: theme.colors.surface }]}
          onPress={() => setCurrentFolderId(f.id)}
          onLongPress={() => handleDeleteFolder(f)}
        >
          <Text style={styles.folderIcon}>📁</Text>
          <Text style={[styles.folderLabel, { color: theme.colors.text }]}>{f.name}</Text>
          <Text style={[styles.folderArrow, { color: theme.colors.textSecondary }]}>→</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.decksGrid}>
        {decksInFolder.map((deck) => (
          <TouchableOpacity
            key={deck.id}
            activeOpacity={0.9}
            onPress={() => openDeckDetail(deck)}
            onLongPress={() =>
              isCustomDeck(deck) &&
              Alert.alert(
                'Supprimer le deck ?',
                `Supprimer "${deck.title}" ?`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Supprimer', style: 'destructive', onPress: () => handleDeckDeleted(deck.id) },
                ]
              )
            }
          >
            <View style={[styles.deckCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.deckIconWrap, { backgroundColor: theme.colors.primary + '20' }]}>
                <Text style={styles.deckIcon}>📇</Text>
              </View>
              <Text style={[styles.deckTitle, { color: theme.colors.text }]} numberOfLines={1}>
                {deck.title}
              </Text>
              <Text style={[styles.deckDesc, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                {deck.description}
              </Text>
              {(() => {
                const stats = computeDeckMasteryStats(deck.cards, reviews);
                if (stats.total > 0) {
                  return (
                    <View style={styles.deckCardProgressWrap}>
                      <View style={[styles.deckCardProgressBar, { backgroundColor: theme.colors.border }]}>
                        <View style={[styles.deckCardProgressSeg, { width: `${(stats.notSeen / stats.total) * 100}%`, backgroundColor: theme.colors.textMuted + '60' }]} />
                        <View style={[styles.deckCardProgressSeg, { width: `${(stats.again / stats.total) * 100}%`, backgroundColor: theme.colors.error + '99' }]} />
                        <View style={[styles.deckCardProgressSeg, { width: `${(stats.hard / stats.total) * 100}%`, backgroundColor: (theme.colors.warning ?? '#F59E0B') + '99' }]} />
                        <View style={[styles.deckCardProgressSeg, { width: `${(stats.mastered / stats.total) * 100}%`, backgroundColor: theme.colors.primary + '99' }]} />
                      </View>
                      <Text style={[styles.deckCardProgressText, { color: theme.colors.textSecondary }]}>
                        {stats.mastered}/{stats.total} maîtrisées
                      </Text>
                    </View>
                  );
                }
                return null;
              })()}
              <View style={styles.deckFooter}>
                <Text style={[styles.deckCount, { color: theme.colors.primary }]}>
                  {deck.cards.length} cartes
                </Text>
                <Text style={[styles.deckAction, { color: theme.colors.primary }]}>Voir →</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => { setNewFolderName(''); setShowNewFolder(true); }}
          style={[styles.addDeckCard, { borderColor: theme.colors.primary, borderStyle: 'dashed' }]}
        >
          <Text style={[styles.addDeckIcon, { color: theme.colors.primary }]}>📁</Text>
          <Text style={[styles.addDeckText, { color: theme.colors.primary }]}>Nouveau dossier</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setCreateModalVisible(true)}
          style={[styles.addDeckCard, { borderColor: theme.colors.primary, borderStyle: 'dashed' }]}
        >
          <Text style={[styles.addDeckIcon, { color: theme.colors.primary }]}>+</Text>
          <Text style={[styles.addDeckText, { color: theme.colors.primary }]}>Créer un deck</Text>
          <Text style={[styles.addDeckHint, { color: theme.colors.textSecondary }]}>
            Manuel ou avec IA
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleImportDeck}
          style={[styles.addDeckCard, { borderColor: theme.colors.secondary, borderStyle: 'dashed' }]}
        >
          <Text style={[styles.addDeckIcon, { color: theme.colors.secondary }]}>📥</Text>
          <Text style={[styles.addDeckText, { color: theme.colors.secondary }]}>Importer un deck</Text>
          <Text style={[styles.addDeckHint, { color: theme.colors.textSecondary }]}>
            Fichier .json
          </Text>
        </TouchableOpacity>
      </View>

      <DeckDetailModal
        visible={deckDetailVisible}
        deck={selectedDeckForDetail}
        onClose={() => {
          setDeckDetailVisible(false);
          setSelectedDeckForDetail(null);
        }}
        onStartSession={(deck) => startSession(deck)}
        onExportDeck={shareDeck}
        onEditDeck={async (deck) => {
          if (isCustomDeck(deck)) {
            setDeckToEdit(deck);
            setEditDeckModalVisible(true);
          } else {
            const customCopy: FlashcardDeck = {
              ...deck,
              id: 'custom-' + generateId(),
              title: deck.title + ' (copie)',
              folderId: currentFolderId === 'root' ? null : currentFolderId,
            };
            const custom = await loadCustomDecks();
            await saveCustomDecks([...custom, customCopy]);
            setDecks((prev) => [...prev.filter((d) => d.id !== customCopy.id), customCopy]);
            setSelectedDeckForDetail(customCopy);
          }
        }}
        onDeckUpdated={handleDeckUpdatedFromDetail}
        loadReviews={loadReviews}
        isCustomDeck={isCustomDeck}
        onDeleteDeck={handleDeckDeleted}
        theme={theme}
      />

      <FlashcardSessionModal
        visible={sessionVisible}
        deck={selectedDeck}
        onClose={() => {
          setSessionVisible(false);
          setSelectedDeck(null);
        }}
        loadReviews={loadReviews}
        saveReviews={saveReviews}
        getNextCard={getNextCard}
        recordReview={recordReview}
        getCardState={getCardState}
        getCardStats={getCardStats}
        getPreviewIntervals={getPreviewIntervals}
        theme={theme}
      />

      <CreateDeckModal
        visible={createModalVisible}
        currentFolderId={currentFolderId}
        onClose={() => setCreateModalVisible(false)}
        onCreated={handleDeckCreated}
        theme={theme}
      />

      <EditDeckModal
        visible={editDeckModalVisible}
        deck={deckToEdit}
        onClose={() => {
          setEditDeckModalVisible(false);
          setDeckToEdit(null);
        }}
        onUpdated={handleDeckUpdated}
        theme={theme}
      />

      <Modal visible={showNewFolder} transparent animationType="fade">
        <View style={styles.folderModalOverlay}>
          <View style={[styles.folderModalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.folderModalTitle, { color: theme.colors.text }]}>Nouveau dossier</Text>
            <TextInput
              style={[styles.folderInput, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Nom du dossier"
              placeholderTextColor={theme.colors.textSecondary}
              value={newFolderName}
              onChangeText={setNewFolderName}
              autoFocus
            />
            <View style={styles.folderModalButtons}>
              <TouchableOpacity onPress={() => setShowNewFolder(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.folderModalBtn, { backgroundColor: theme.colors.primary }]} onPress={handleCreateFolder}>
                <Text style={[styles.folderModalBtnText, { color: theme.colors.buttonText }]}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
    </SafeAreaView>
  );
}

interface DeckDetailModalProps {
  visible: boolean;
  deck: FlashcardDeck | null;
  onClose: () => void;
  onStartSession: (deck: FlashcardDeck) => void;
  onExportDeck: (deck: FlashcardDeck) => Promise<boolean>;
  onEditDeck: (deck: FlashcardDeck) => void;
  onDeckUpdated: (deck: FlashcardDeck) => void;
  onDeleteDeck: (deckId: string) => void;
  loadReviews: () => Promise<Record<string, CardReviewState>>;
  isCustomDeck: (deck: FlashcardDeck) => boolean;
  theme: ReturnType<typeof useTheme>['theme'];
}

function DeckDetailModal({
  visible,
  deck,
  onClose,
  onStartSession,
  onExportDeck,
  onEditDeck,
  onDeckUpdated,
  onDeleteDeck,
  loadReviews,
  isCustomDeck,
  theme,
}: DeckDetailModalProps) {
  const [localDeck, setLocalDeck] = useState<FlashcardDeck | null>(null);
  const [masteryStats, setMasteryStats] = useState<{ total: number; notSeen: number; again: number; hard: number; mastered: number } | null>(null);
  const [viewingCard, setViewingCard] = useState<Flashcard | null>(null);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editFront, setEditFront] = useState('');
  const [editBack, setEditBack] = useState('');
  const [editExample, setEditExample] = useState('');
  const [addingNewCard, setAddingNewCard] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');
  const [cardFlipped, setCardFlipped] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  React.useEffect(() => {
    if (visible && deck) {
      setLocalDeck(deck);
      setViewingCard(null);
      setEditingCardId(null);
      setAddingNewCard(false);
      setNewFront('');
      setNewBack('');
      setNewExample('');
      setCardFlipped(false);
      setMenuVisible(false);
      loadReviews().then((reviews) => {
        setMasteryStats(computeDeckMasteryStats(deck.cards, reviews));
      });
    }
  }, [visible, deck?.id, loadReviews]);

  React.useEffect(() => {
    if (visible && localDeck) {
      loadReviews().then((reviews) => {
        setMasteryStats(computeDeckMasteryStats(localDeck.cards, reviews));
      });
    }
  }, [visible, localDeck?.id, localDeck?.cards?.length, loadReviews]);

  const handleSaveCard = () => {
    if (!localDeck || !editingCardId || !editFront.trim() || !editBack.trim()) return;
    const updated: FlashcardDeck = {
      ...localDeck,
      cards: localDeck.cards.map((c) =>
        c.id === editingCardId
          ? { ...c, front: editFront.trim(), back: editBack.trim(), example: editExample.trim() || undefined }
          : c
      ),
    };
    setLocalDeck(updated);
    setEditingCardId(null);
    setViewingCard(null);
    setEditFront('');
    setEditBack('');
    setEditExample('');
    onDeckUpdated(updated);
  };

  const handleAddNewCard = () => {
    if (!localDeck || !newFront.trim() || !newBack.trim()) return;
    const updated: FlashcardDeck = {
      ...localDeck,
      cards: [...localDeck.cards, { id: generateId(), front: newFront.trim(), back: newBack.trim(), example: newExample.trim() || undefined }],
    };
    setLocalDeck(updated);
    setAddingNewCard(false);
    setNewFront('');
    setNewBack('');
    setNewExample('');
    onDeckUpdated(updated);
  };

  const handleDeleteCard = (cardId: string) => {
    if (!localDeck) return;
    const updated: FlashcardDeck = { ...localDeck, cards: localDeck.cards.filter((c) => c.id !== cardId) };
    setLocalDeck(updated);
    setViewingCard(null);
    setEditingCardId(null);
    onDeckUpdated(updated);
  };

  const handleCardTap = (card: Flashcard) => {
    setViewingCard(card);
    setCardFlipped(false);
  };

  const handleStartEditFromView = (card: Flashcard) => {
    setViewingCard(null);
    setEditingCardId(card.id);
    setEditFront(card.front);
    setEditBack(card.back);
    setEditExample(card.example ?? '');
  };

  const displayDeck = localDeck ?? deck;
  const styles = createStyles(theme);
  if (!deck) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <View style={[styles.modalHeader, { paddingTop: 20 }]}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]} numberOfLines={1}>{displayDeck?.title}</Text>
          <CloseButton onPress={onClose} color={theme.colors.primary} />
        </View>
        {menuVisible && (
          <>
            <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={() => setMenuVisible(false)} />
            <View style={[styles.deckMenu, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <TouchableOpacity
                style={styles.deckMenuItem}
                onPress={async () => {
                  setMenuVisible(false);
                  const ok = await onExportDeck(displayDeck!);
                  if (!ok) Alert.alert('Partage', 'Impossible de partager sur cet appareil.');
                }}
              >
                <Text style={[styles.deckMenuItemText, { color: theme.colors.text }]}>📤 Exporter / Partager</Text>
              </TouchableOpacity>
              {isCustomDeck(deck) ? (
                <TouchableOpacity
                  style={styles.deckMenuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    onEditDeck(displayDeck!);
                  }}
                >
                  <Text style={[styles.deckMenuItemText, { color: theme.colors.text }]}>✏️ Modifier le paquet</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.deckMenuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    onEditDeck(displayDeck!);
                  }}
                >
                  <Text style={[styles.deckMenuItemText, { color: theme.colors.text }]}>📋 Dupliquer pour modifier</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
        <Text style={[styles.deckDetailDesc, { color: theme.colors.textSecondary }]}>{displayDeck?.description}</Text>
        <View style={styles.menuTriggerRow}>
          <TouchableOpacity
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={() => setMenuVisible((v) => !v)}
            style={[styles.menuTriggerBtn, { backgroundColor: theme.colors.border + '40' }]}
          >
            <Text style={[styles.menuTriggerText, { color: theme.colors.text }]}>⋮</Text>
          </TouchableOpacity>
        </View>
        <Button
          title="▶ Commencer la session"
          onPress={() => onStartSession(displayDeck!)}
          variant="primary"
          style={styles.deckDetailStartBtn}
        />

        {masteryStats && masteryStats.total > 0 && (
          <View style={styles.deckDetailProgressSection}>
            <Text style={[styles.deckDetailProgressTitle, { color: theme.colors.text }]}>
              Avancement • {masteryStats.total - masteryStats.notSeen}/{masteryStats.total} vues
            </Text>
            <View style={[styles.deckDetailProgressBar, { backgroundColor: theme.colors.border }]}>
              <View
                style={[
                  styles.deckDetailProgressSegment,
                  { width: `${(masteryStats.notSeen / masteryStats.total) * 100}%`, backgroundColor: theme.colors.textMuted + '60' },
                ]}
              />
              <View
                style={[
                  styles.deckDetailProgressSegment,
                  { width: `${(masteryStats.again / masteryStats.total) * 100}%`, backgroundColor: theme.colors.error + '99' },
                ]}
              />
              <View
                style={[
                  styles.deckDetailProgressSegment,
                  { width: `${(masteryStats.hard / masteryStats.total) * 100}%`, backgroundColor: (theme.colors.warning ?? '#F59E0B') + '99' },
                ]}
              />
              <View
                style={[
                  styles.deckDetailProgressSegment,
                  { width: `${(masteryStats.mastered / masteryStats.total) * 100}%`, backgroundColor: theme.colors.primary + '99' },
                ]}
              />
            </View>
            <View style={styles.deckDetailProgressLegend}>
              <View style={styles.deckDetailProgressLegendItem}>
                <View style={[styles.deckDetailProgressDot, { backgroundColor: theme.colors.textMuted + '60' }]} />
                <Text style={[styles.deckDetailProgressLegendText, { color: theme.colors.textSecondary }]}>Non vues ({masteryStats.notSeen})</Text>
              </View>
              <View style={styles.deckDetailProgressLegendItem}>
                <View style={[styles.deckDetailProgressDot, { backgroundColor: theme.colors.error }]} />
                <Text style={[styles.deckDetailProgressLegendText, { color: theme.colors.textSecondary }]}>Pas du tout ({masteryStats.again})</Text>
              </View>
              <View style={styles.deckDetailProgressLegendItem}>
                <View style={[styles.deckDetailProgressDot, { backgroundColor: theme.colors.warning ?? '#F59E0B' }]} />
                <Text style={[styles.deckDetailProgressLegendText, { color: theme.colors.textSecondary }]}>Moyen ({masteryStats.hard})</Text>
              </View>
              <View style={styles.deckDetailProgressLegendItem}>
                <View style={[styles.deckDetailProgressDot, { backgroundColor: theme.colors.primary }]} />
                <Text style={[styles.deckDetailProgressLegendText, { color: theme.colors.textSecondary }]}>Maîtrisées ({masteryStats.mastered})</Text>
              </View>
            </View>
          </View>
        )}

        <Text style={[styles.deckDetailCardsTitle, { color: theme.colors.text }]}>Cartes ({displayDeck?.cards.length ?? 0})</Text>

        {viewingCard ? (
          <View style={styles.deckDetailCardViewContainer}>
            <FlashcardFlipCard
              front={viewingCard.front}
              back={viewingCard.back}
              example={viewingCard.example}
              isFlipped={cardFlipped}
              onFlip={() => setCardFlipped(!cardFlipped)}
            />
            <View style={styles.deckDetailCardViewBtns}>
              {isCustomDeck(deck) ? (
                <>
                  <TouchableOpacity
                    style={[styles.deckDetailCardViewBtn, { backgroundColor: theme.colors.primary }]}
                    onPress={() => handleStartEditFromView(viewingCard)}
                  >
                    <Text style={[styles.deckDetailCardViewBtnText, { color: theme.colors.buttonText }]}>✏️ Modifier</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deckDetailCardViewBtn, { backgroundColor: theme.colors.error }]}
                    onPress={() =>
                      Alert.alert('Supprimer la carte ?', 'Cette action est irréversible.', [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Supprimer', style: 'destructive', onPress: () => handleDeleteCard(viewingCard.id) },
                      ])
                    }
                  >
                    <Text style={[styles.deckDetailCardViewBtnText, { color: '#fff' }]}>🗑️ Supprimer</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={[styles.deckDetailCardViewBtn, { backgroundColor: theme.colors.secondary }]}
                  onPress={() => onEditDeck(displayDeck!)}
                >
                  <Text style={[styles.deckDetailCardViewBtnText, { color: theme.colors.buttonText }]}>📋 Dupliquer pour modifier</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.deckDetailCardViewBtn, { borderWidth: 2, borderColor: theme.colors.border }]}
                onPress={() => setViewingCard(null)}
              >
                <Text style={[styles.deckDetailCardViewBtnText, { color: theme.colors.text }]}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : addingNewCard ? (
          <View style={[styles.deckDetailCardEdit, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Question</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={newFront}
              onChangeText={setNewFront}
              placeholder="Face avant"
              placeholderTextColor={theme.colors.textMuted}
            />
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Réponse</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={newBack}
              onChangeText={setNewBack}
              placeholder="Face arrière"
              placeholderTextColor={theme.colors.textMuted}
            />
            <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Exemple concret (optionnel)</Text>
            <TextInput
              style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={newExample}
              onChangeText={setNewExample}
              placeholder="Cas clinique ou exemple"
              placeholderTextColor={theme.colors.textMuted}
              multiline
            />
            <View style={styles.deckDetailCardEditBtns}>
              <TouchableOpacity onPress={() => { setAddingNewCard(false); setNewFront(''); setNewBack(''); setNewExample(''); }}>
                <Text style={[styles.deckDetailCancelText, { color: theme.colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deckDetailSaveBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleAddNewCard}
                disabled={!newFront.trim() || !newBack.trim()}
              >
                <Text style={[styles.deckDetailSaveText, { color: theme.colors.buttonText }]}>Ajouter</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
        <ScrollView style={styles.deckDetailCardsList} showsVerticalScrollIndicator={false}>
          {displayDeck?.cards.map((card) =>
            editingCardId === card.id ? (
              <View key={card.id} style={[styles.deckDetailCardEdit, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Question</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
                  value={editFront}
                  onChangeText={setEditFront}
                  placeholder="Face avant"
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Réponse</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
                  value={editBack}
                  onChangeText={setEditBack}
                  placeholder="Face arrière"
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Exemple concret (optionnel)</Text>
                <TextInput
                  style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
                  value={editExample}
                  onChangeText={setEditExample}
                  placeholder="Cas clinique ou exemple"
                  placeholderTextColor={theme.colors.textMuted}
                  multiline
                />
                <View style={styles.deckDetailCardEditBtns}>
                  <TouchableOpacity onPress={() => { setEditingCardId(null); setEditFront(''); setEditBack(''); setEditExample(''); }}>
                    <Text style={[styles.deckDetailCancelText, { color: theme.colors.textSecondary }]}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.deckDetailSaveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSaveCard}>
                    <Text style={[styles.deckDetailSaveText, { color: theme.colors.buttonText }]}>Enregistrer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                key={card.id}
                style={[styles.deckDetailCardItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleCardTap(card)}
                activeOpacity={0.8}
              >
                <Text style={[styles.deckDetailCardFront, { color: theme.colors.text }]} numberOfLines={2}>
                  {card.front}
                </Text>
                <Text style={[styles.deckDetailCardBack, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                  {card.back}
                </Text>
                <Text style={[styles.deckDetailCardArrow, { color: theme.colors.primary }]}>Voir / Modifier →</Text>
              </TouchableOpacity>
            )
          )}
        </ScrollView>
        )}
        {isCustomDeck(deck) && !viewingCard && !addingNewCard && !editingCardId && (
          <TouchableOpacity
            style={[styles.deckDetailAddCardBtn, { borderColor: theme.colors.primary }]}
            onPress={() => setAddingNewCard(true)}
          >
            <Text style={[styles.deckDetailAddCardText, { color: theme.colors.primary }]}>➕ Ajouter des cartes</Text>
          </TouchableOpacity>
        )}
        {isCustomDeck(deck) && (
          <TouchableOpacity
            style={[styles.deckDetailDeleteBtn, { borderColor: theme.colors.error }]}
            onPress={() =>
              Alert.alert(
                'Supprimer le paquet ?',
                `Supprimer "${deck.title}" ?`,
                [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Supprimer', style: 'destructive', onPress: () => { onDeleteDeck(deck.id); onClose(); } },
                ]
              )
            }
          >
            <Text style={[styles.deckDetailDeleteText, { color: theme.colors.error }]}>Supprimer le paquet</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>
    </Modal>
  );
}

interface EditDeckModalProps {
  visible: boolean;
  deck: FlashcardDeck | null;
  onClose: () => void;
  onUpdated: (deck: FlashcardDeck) => void;
  theme: ReturnType<typeof useTheme>['theme'];
}

function EditDeckModal({ visible, deck, onClose, onUpdated, theme }: EditDeckModalProps) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');

  React.useEffect(() => {
    if (visible && deck) {
      setTitle(deck.title);
      setDescription(deck.description);
      setCards([...deck.cards]);
    }
  }, [visible, deck?.id]);

  const handleSave = async () => {
    if (!deck || !title.trim() || cards.length === 0) return;
    const updated: FlashcardDeck = {
      ...deck,
      title: title.trim(),
      description: description.trim(),
      cards,
    };
    const custom = await loadCustomDecks();
    await saveCustomDecks(custom.map((d) => (d.id === deck.id ? updated : d)));
    onUpdated(updated);
    onClose();
  };

  const handleAddCard = () => {
    if (newFront.trim() && newBack.trim()) {
      const example = newExample.trim() || undefined;
      if (editingCard) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === editingCard.id ? { ...c, front: newFront.trim(), back: newBack.trim(), example } : c
          )
        );
        setEditingCard(null);
      } else {
        setCards((prev) => [...prev, { id: generateId(), front: newFront.trim(), back: newBack.trim(), example }]);
      }
      setNewFront('');
      setNewBack('');
      setNewExample('');
    }
  };

  const handleRemoveCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const styles = createStyles(theme);
  if (!deck) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.createModal, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <View style={[styles.createHeader, { paddingTop: 20 }]}>
          <Text style={[styles.createTitle, { color: theme.colors.text }]}>Modifier le paquet</Text>
          <CloseButton onPress={onClose} color={theme.colors.primary} />
        </View>
        <ScrollView style={styles.createContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Titre</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
            placeholder="Titre du paquet"
            placeholderTextColor={theme.colors.textMuted}
            value={title}
            onChangeText={setTitle}
          />
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Description</Text>
          <TextInput
            style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
            placeholder="Description"
            placeholderTextColor={theme.colors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Question</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
            placeholder="Face avant"
            placeholderTextColor={theme.colors.textMuted}
            value={newFront}
            onChangeText={setNewFront}
          />
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Réponse</Text>
          <TextInput
            style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
            placeholder="Face arrière"
            placeholderTextColor={theme.colors.textMuted}
            value={newBack}
            onChangeText={setNewBack}
          />
          <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Exemple concret (optionnel)</Text>
          <TextInput
            style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
            placeholder="Cas clinique ou exemple"
            placeholderTextColor={theme.colors.textMuted}
            value={newExample}
            onChangeText={setNewExample}
            multiline
          />
          <Button title={editingCard ? 'Modifier' : 'Ajouter'} onPress={handleAddCard} variant="primary" style={styles.createBtn} />
          {cards.map((card) => (
            <View key={card.id} style={[styles.cardItem, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.cardItemContent}>
                <Text style={[styles.cardItemFront, { color: theme.colors.text }]} numberOfLines={1}>{card.front}</Text>
                <Text style={[styles.cardItemBack, { color: theme.colors.textSecondary }]} numberOfLines={1}>{card.back}</Text>
                {card.example ? <Text style={[styles.cardItemExample, { color: theme.colors.primary }]} numberOfLines={1}>📌 {card.example}</Text> : null}
              </View>
              <View style={styles.cardItemActions}>
                <TouchableOpacity onPress={() => { setEditingCard(card); setNewFront(card.front); setNewBack(card.back); setNewExample(card.example ?? ''); }}>
                  <Text style={[styles.cardItemBtn, { color: theme.colors.primary }]}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleRemoveCard(card.id)}>
                  <Text style={[styles.cardItemBtn, { color: theme.colors.error }]}>Suppr.</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <Button title="Enregistrer" onPress={handleSave} variant="primary" style={styles.saveBtn} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

interface FlashcardSessionModalProps {
  visible: boolean;
  deck: FlashcardDeck | null;
  onClose: () => void;
  loadReviews: () => Promise<Record<string, CardReviewState>>;
  saveReviews: (r: Record<string, CardReviewState>) => Promise<void>;
  getNextCard: (cards: Flashcard[], reviews: Record<string, CardReviewState>) => Flashcard | null;
  recordReview: (state: CardReviewState, quality: number) => CardReviewState;
  getCardState: () => CardReviewState;
  getCardStats?: (reviews: Record<string, CardReviewState>) => { total: number; withReview: number; successRate: number };
  getPreviewIntervals?: (state: CardReviewState) => { again: number; hard: number; good: number; easy: number };
  theme: ReturnType<typeof useTheme>['theme'];
}

function FlashcardSessionModal({
  visible,
  deck,
  onClose,
  loadReviews,
  saveReviews,
  getNextCard,
  recordReview,
  getCardState,
  getCardStats,
  getPreviewIntervals,
  theme,
}: FlashcardSessionModalProps) {
  const navigation = useNavigation();
  const [reviews, setReviews] = useState<Record<string, CardReviewState>>({});
  const [currentCard, setCurrentCard] = useState<Flashcard | null>(null);
  const [showBack, setShowBack] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const openChatWithCard = () => {
    if (!currentCard) return;
    hapticLight();
    (navigation as any).navigate('MedicalChat', {
      initialPrompt: `Explique-moi cette carte : "${currentCard.front}" — ${currentCard.back}`,
    });
  };

  React.useEffect(() => {
    if (visible && deck) {
      loadReviews().then(setReviews);
      setInitialized(true);
    } else {
      setCurrentCard(null);
      setShowBack(false);
      setInitialized(false);
    }
  }, [visible, deck?.id]);

  React.useEffect(() => {
    if (initialized && deck && Object.keys(reviews).length >= 0) {
      const next = getNextCard(deck.cards, reviews);
      setCurrentCard(next);
      setShowBack(false);
    }
  }, [deck, reviews, initialized]);

  const handleQuality = async (quality: number) => {
    if (!currentCard || !deck) return;
    const initialState = reviews[currentCard.id] || getCardState();
    const newState = recordReview(initialState, quality);
    const nextReviews = { ...reviews, [currentCard.id]: newState };
    setReviews(nextReviews);
    await saveReviews(nextReviews);
    // Sync créature : bonnes réponses (Bien/Très bien) + temps d'étude (~1 min/carte)
    if (quality >= 3) {
      hapticSuccess();
      addCorrectAnswers(1).catch(() => {});
    } else hapticLight();
    addStudyMinutes(1).catch(() => {});
    const next = getNextCard(deck.cards, nextReviews);
    setCurrentCard(next);
    setShowBack(false);
    if (!next) {
      addSandwich(1).catch(() => {});
      onClose();
    }
  };

  const styles = createStyles(theme);
  if (!deck) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <View style={[styles.modalHeader, { paddingTop: 20 }]}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]} numberOfLines={1}>{deck.title}</Text>
          <CloseButton onPress={onClose} color={theme.colors.primary} />
        </View>

        {currentCard ? (
          <>
            <FlashcardFlipCard
              key={currentCard.id}
              front={currentCard.front}
              back={currentCard.back}
              example={currentCard.example}
              isFlipped={showBack}
              onFlip={() => setShowBack(!showBack)}
            />

            {showBack && (
              <View style={styles.qualitySection}>
                <TouchableOpacity
                  style={[styles.askAiBtn, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}
                  onPress={openChatWithCard}
                >
                  <Text style={[styles.askAiText, { color: theme.colors.primary }]}>🩺 Expliquer avec l'IA</Text>
                </TouchableOpacity>
                <Text style={[styles.qualityLabel, { color: theme.colors.textSecondary }]}>
                  Tu te souviens ?
                </Text>
                <View style={styles.qualityBtns}>
                  {(() => {
                    const intervals = getPreviewIntervals
                      ? getPreviewIntervals(reviews[currentCard.id] || getCardState())
                      : { again: 0, hard: 1, good: 3, easy: 7 };
                    return (
                      <>
                        <PressableScale
                          style={[styles.qualityBtnBlock, { backgroundColor: theme.colors.error + '20', borderColor: theme.colors.error + '60' }]}
                          onPress={() => handleQuality(1)}
                        >
                          <Text style={[styles.qualityBtnLabel, { color: theme.colors.error }]}>Pas du tout</Text>
                          <Text style={[styles.qualityBtnTime, { color: theme.colors.textSecondary }]}>
                            Réapparaît dans {formatInterval(intervals.again)}
                          </Text>
                        </PressableScale>
                        <PressableScale
                          style={[styles.qualityBtnBlock, { backgroundColor: (theme.colors.warning ?? '#F59E0B') + '25', borderColor: (theme.colors.warning ?? '#F59E0B') + '60' }]}
                          onPress={() => handleQuality(2)}
                        >
                          <Text style={[styles.qualityBtnLabel, { color: theme.colors.warning ?? '#F59E0B' }]}>Moyen</Text>
                          <Text style={[styles.qualityBtnTime, { color: theme.colors.textSecondary }]}>
                            Réapparaît dans {formatInterval(intervals.hard)}
                          </Text>
                        </PressableScale>
                        <PressableScale
                          style={[styles.qualityBtnBlock, { backgroundColor: (theme.colors.success ?? '#22C55E') + '25', borderColor: (theme.colors.success ?? '#22C55E') + '60' }]}
                          onPress={() => handleQuality(3)}
                        >
                          <Text style={[styles.qualityBtnLabel, { color: theme.colors.success ?? '#22C55E' }]}>Bien</Text>
                          <Text style={[styles.qualityBtnTime, { color: theme.colors.textSecondary }]}>
                            Réapparaît dans {formatInterval(intervals.good)}
                          </Text>
                        </PressableScale>
                        <PressableScale
                          style={[styles.qualityBtnBlock, { backgroundColor: theme.colors.secondary + '25', borderColor: theme.colors.secondary + '60' }]}
                          onPress={() => handleQuality(4)}
                        >
                          <Text style={[styles.qualityBtnLabel, { color: theme.colors.secondary }]}>Très bien</Text>
                          <Text style={[styles.qualityBtnTime, { color: theme.colors.textSecondary }]}>
                            Réapparaît dans {formatInterval(intervals.easy)}
                          </Text>
                        </PressableScale>
                      </>
                    );
                  })()}
                </View>
              </View>
            )}
          </>
        ) : (
          <View style={styles.doneContainer}>
            <Text style={styles.doneEmoji}>🎉</Text>
            <Text style={[styles.doneText, { color: theme.colors.text }]}>Session terminée !</Text>
            <Text style={[styles.doneSubtext, { color: theme.colors.textSecondary }]}>
              Toutes les cartes ont été révisées
            </Text>
            {getCardStats && deck && (
              <View style={[styles.statsRow, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.statsText, { color: theme.colors.textSecondary }]}>
                  {getCardStats(reviews).withReview}/{getCardStats(reviews).total} cartes révisées
                  {getCardStats(reviews).successRate > 0 && ` • ${getCardStats(reviews).successRate}% succès`}
                </Text>
              </View>
            )}
            <Button title="Fermer" onPress={onClose} variant="primary" style={styles.doneBtn} />
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

interface CreateDeckModalProps {
  visible: boolean;
  currentFolderId: string;
  onClose: () => void;
  onCreated: (deck: FlashcardDeck) => void;
  theme: ReturnType<typeof useTheme>['theme'];
}

function CreateDeckModal({ visible, currentFolderId, onClose, onCreated, theme }: CreateDeckModalProps) {
  const [step, setStep] = useState<'form' | 'ai' | 'cards'>('form');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [aiTopic, setAiTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newExample, setNewExample] = useState('');

  const reset = () => {
    setStep('form');
    setTitle('');
    setDescription('');
    setAiTopic('');
    setCards([]);
    setEditingCard(null);
    setNewFront('');
    setNewBack('');
    setNewExample('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleCreateWithAI = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    try {
      const generated = await generateFlashcardsWithAI(aiTopic.trim());
      setCards(generated);
      if (!title.trim()) setTitle(aiTopic.trim());
      setStep('cards');
    } catch {
      setCards([]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddCard = () => {
    if (newFront.trim() && newBack.trim()) {
      const example = newExample.trim() || undefined;
      if (editingCard) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === editingCard.id ? { ...c, front: newFront.trim(), back: newBack.trim(), example } : c
          )
        );
        setEditingCard(null);
      } else {
        setCards((prev) => [...prev, { id: generateId(), front: newFront.trim(), back: newBack.trim(), example }]);
      }
      setNewFront('');
      setNewBack('');
      setNewExample('');
    }
  };

  const handleRemoveCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSaveDeck = async () => {
    if (!title.trim() || cards.length === 0) return;
    const deck: FlashcardDeck = {
      id: 'custom-' + generateId(),
      title: title.trim(),
      description: description.trim() || 'Deck personnalisé',
      cards,
      folderId: currentFolderId === 'root' ? null : currentFolderId,
    };
    const custom = await loadCustomDecks();
    await saveCustomDecks([...custom, deck]);
    onCreated(deck);
    handleClose();
  };

  const styles = createStyles(theme);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <SafeAreaView style={[styles.createModal, { backgroundColor: theme.colors.background }]} edges={['left', 'right']}>
        <View style={[styles.createHeader, { paddingTop: 20 }]}>
          <Text style={[styles.createTitle, { color: theme.colors.text }]} numberOfLines={1}>
            {step === 'form' ? 'Nouveau deck' : step === 'ai' ? 'Générer avec IA' : 'Cartes'}
          </Text>
          <CloseButton onPress={handleClose} color={theme.colors.primary} />
        </View>

        <ScrollView style={styles.createContent} showsVerticalScrollIndicator={false}>
          {step === 'form' && (
            <>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Titre</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Ex: Anatomie - Squelette"
                placeholderTextColor={theme.colors.textMuted}
                value={title}
                onChangeText={setTitle}
              />
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Description (optionnel)</Text>
              <TextInput
                style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Ex: Les os du corps humain"
                placeholderTextColor={theme.colors.textMuted}
                value={description}
                onChangeText={setDescription}
                multiline
              />
              <View style={styles.createActions}>
                <Button
                  title="Générer avec IA"
                  onPress={() => setStep('ai')}
                  variant="outline"
                  style={styles.createBtn}
                />
                <Button
                  title="Ajouter des cartes manuellement"
                  onPress={() => setStep('cards')}
                  variant="primary"
                  style={styles.createBtn}
                />
              </View>
            </>
          )}

          {step === 'ai' && (
            <>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
                Sujet (ex: médecine, anatomie, biochimie)
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Ex: Anatomie du cœur"
                placeholderTextColor={theme.colors.textMuted}
                value={aiTopic}
                onChangeText={setAiTopic}
              />
              <Button
                title={aiLoading ? 'Génération...' : 'Générer'}
                onPress={handleCreateWithAI}
                disabled={aiLoading || !aiTopic.trim()}
                loading={aiLoading}
                variant="primary"
                style={styles.createBtn}
              />
              <View style={styles.backLinks}>
                <TouchableOpacity onPress={() => setStep('form')}>
                  <Text style={[styles.backLinkText, { color: theme.colors.textSecondary }]}>← Retour</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setStep('cards')}>
                  <Text style={[styles.backLinkText, { color: theme.colors.primary }]}>Ajouter manuellement →</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {step === 'cards' && (
            <>
              <View style={styles.cardsHeader}>
                <Text style={[styles.cardsCount, { color: theme.colors.text }]}>
                  {cards.length} carte(s)
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setEditingCard(null);
                    setNewFront('');
                    setNewBack('');
                    setStep('form');
                  }}
                >
                  <Text style={[styles.backLinkText, { color: theme.colors.primary }]}>← Modifier le deck</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Question</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Face avant"
                placeholderTextColor={theme.colors.textMuted}
                value={newFront}
                onChangeText={setNewFront}
              />
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Réponse</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Face arrière"
                placeholderTextColor={theme.colors.textMuted}
                value={newBack}
                onChangeText={setNewBack}
              />
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Exemple concret (optionnel)</Text>
              <TextInput
                style={[styles.input, styles.inputArea, { backgroundColor: theme.colors.surface, color: theme.colors.text }]}
                placeholder="Cas clinique ou exemple pour ancrer la notion"
                placeholderTextColor={theme.colors.textMuted}
                value={newExample}
                onChangeText={setNewExample}
                multiline
              />
              <Button
                title={editingCard ? 'Modifier' : 'Ajouter'}
                onPress={handleAddCard}
                variant="primary"
                style={styles.createBtn}
              />

              {cards.map((card) => (
                <View key={card.id} style={[styles.cardItem, { backgroundColor: theme.colors.surface }]}>
                  <View style={styles.cardItemContent}>
                    <Text style={[styles.cardItemFront, { color: theme.colors.text }]} numberOfLines={1}>
                      {card.front}
                    </Text>
                    <Text style={[styles.cardItemBack, { color: theme.colors.textSecondary }]} numberOfLines={1}>
                      {card.back}
                    </Text>
                    {card.example ? (
                      <Text style={[styles.cardItemExample, { color: theme.colors.primary }]} numberOfLines={1}>
                        📌 {card.example}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.cardItemActions}>
                    <TouchableOpacity
                      onPress={() => {
                        setEditingCard(card);
                        setNewFront(card.front);
                        setNewBack(card.back);
                        setNewExample(card.example ?? '');
                      }}
                    >
                      <Text style={[styles.cardItemBtn, { color: theme.colors.primary }]}>Modifier</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleRemoveCard(card.id)}>
                      <Text style={[styles.cardItemBtn, { color: theme.colors.error }]}>Suppr.</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}

              <Button
                title="Enregistrer le deck"
                onPress={handleSaveDeck}
                disabled={!title.trim() || cards.length === 0}
                variant="primary"
                style={styles.saveBtn}
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function createStyles(theme: ReturnType<typeof useTheme>['theme']) {
  return StyleSheet.create({
    container: { flex: 1 },
    breadcrumb: { maxHeight: 48, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    breadcrumbContent: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row' },
    breadcrumbRow: { flexDirection: 'row', alignItems: 'center' },
    breadcrumbText: { fontSize: 14, fontWeight: '600' },
    breadcrumbSep: { fontSize: 14 },
    folderCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 16,
      marginBottom: 12,
    },
    folderIcon: { fontSize: 24, marginRight: 12 },
    folderLabel: { flex: 1, fontSize: 16, fontWeight: '600' },
    folderArrow: { fontSize: 18 },
    scroll: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    header: { marginBottom: 28 },
    title: { fontSize: 28, fontWeight: '800' },
    subtitle: { fontSize: 15, marginTop: 6 },
    decksGrid: { gap: 16 },
    deckCard: {
      padding: 20,
      borderRadius: 20,
      marginBottom: 12,
      ...Platform.select({
        ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
        android: { elevation: 6 },
      }),
    },
    deckIconWrap: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    deckIcon: { fontSize: 24 },
    deckTitle: { fontSize: 16, fontWeight: '700' },
    deckDesc: { fontSize: 13, marginTop: 4 },
    deckCardProgressWrap: { marginTop: 10 },
    deckCardProgressBar: { height: 6, borderRadius: 3, flexDirection: 'row', overflow: 'hidden' },
    deckCardProgressSeg: { height: '100%', minWidth: 0 },
    deckCardProgressText: { fontSize: 11, marginTop: 4 },
    deckFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
    deckCount: { fontSize: 13, fontWeight: '600' },
    deckAction: { fontSize: 14, fontWeight: '600' },
    addDeckCard: {
      padding: 20,
      borderRadius: 20,
      borderWidth: 2,
      alignItems: 'center',
      marginBottom: 12,
    },
    addDeckIcon: { fontSize: 36, fontWeight: '300' },
    addDeckText: { fontSize: 16, fontWeight: '700', marginTop: 8 },
    addDeckHint: { fontSize: 12, marginTop: 4 },
    modalContainer: { flex: 1, padding: 24 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
    modalTitle: { fontSize: 20, fontWeight: '700', flex: 1, marginRight: 12 },
    menuTriggerRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 },
    menuTriggerBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    menuTriggerText: { fontSize: 20, fontWeight: '700' },
    deckMenu: { position: 'absolute', top: 100, right: 24, minWidth: 200, borderRadius: 12, borderWidth: 1, paddingVertical: 6, zIndex: 1000, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
    deckMenuItem: { paddingVertical: 12, paddingHorizontal: 16 },
    deckMenuItemText: { fontSize: 15, fontWeight: '500' },
    deckDetailDesc: { fontSize: 15, marginBottom: 12, color: theme.colors.textSecondary },
    deckDetailStartBtn: { marginBottom: 12 },
    deckDetailProgressSection: { marginBottom: 20 },
    deckDetailProgressTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    deckDetailProgressBar: { height: 10, borderRadius: 5, flexDirection: 'row', overflow: 'hidden' },
    deckDetailProgressSegment: { height: '100%', minWidth: 0 },
    deckDetailProgressLegend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 10 },
    deckDetailProgressLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    deckDetailProgressDot: { width: 8, height: 8, borderRadius: 4 },
    deckDetailProgressLegendText: { fontSize: 12 },
    deckDetailCardsTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
    deckDetailCardsList: { flex: 1, maxHeight: 300 },
    deckDetailCardItem: {
      padding: 16,
      borderRadius: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    deckDetailCardFront: { fontSize: 15, fontWeight: '600' },
    deckDetailCardBack: { fontSize: 13, marginTop: 4 },
    deckDetailCardArrow: { fontSize: 12, marginTop: 6, fontWeight: '600' },
    deckDetailCardEdit: {
      padding: 16,
      borderRadius: 14,
      marginBottom: 10,
      borderWidth: 2,
      borderColor: theme.colors.primary + '60',
    },
    deckDetailCardEditBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 12 },
    deckDetailCancelText: { fontSize: 14, fontWeight: '600' },
    deckDetailSaveBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
    deckDetailSaveText: { fontSize: 14, fontWeight: '600' },
    deckDetailCardViewContainer: { marginBottom: 16 },
    deckDetailCardViewBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, justifyContent: 'center' },
    deckDetailCardViewBtn: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
    deckDetailCardViewBtnText: { fontSize: 15, fontWeight: '600' },
    deckDetailAddCardBtn: { padding: 14, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', marginTop: 12 },
    deckDetailAddCardText: { fontSize: 16, fontWeight: '600' },
    deckDetailDeleteBtn: { marginTop: 20, padding: 14, borderRadius: 12, borderWidth: 2, alignItems: 'center' },
    deckDetailDeleteText: { fontSize: 14, fontWeight: '600' },
    qualitySection: { marginTop: 24, paddingHorizontal: 4, alignItems: 'center' },
    askAiBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 16,
    },
    askAiText: { fontSize: 14, fontWeight: '600' },
    qualityLabel: { fontSize: 14, marginBottom: 12, textAlign: 'center' },
    qualityBtns: { gap: 10, width: '100%', maxWidth: 320, alignSelf: 'center' },
    qualityBtn: { flex: 1, minWidth: 70 },
    qualityBtnBlock: {
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 14,
      borderWidth: 2,
      alignItems: 'center',
      width: '100%',
    },
    qualityBtnLabel: { fontSize: 16, fontWeight: '700' },
    qualityBtnTime: { fontSize: 12, marginTop: 4 },
    doneContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    doneEmoji: { fontSize: 64, marginBottom: 16 },
    doneText: { fontSize: 24, fontWeight: '700' },
    doneSubtext: { fontSize: 15, marginTop: 8 },
    statsRow: { marginTop: 16, padding: 12, borderRadius: 12 },
    statsText: { fontSize: 14 },
    doneBtn: { marginTop: 24 },
    createModal: { flex: 1 },
    createHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 16 },
    createTitle: { fontSize: 20, fontWeight: '700', flex: 1, marginRight: 12 },
    createContent: { flex: 1, paddingHorizontal: 20 },
    label: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
    input: {
      height: 48,
      borderRadius: 14,
      paddingHorizontal: 16,
      fontSize: 16,
      marginBottom: 16,
    },
    inputArea: { height: 80, paddingTop: 12 },
    createActions: { gap: 12, marginTop: 8 },
    createBtn: { marginBottom: 16 },
    backLink: { marginTop: 8 },
    backLinks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
    backLinkText: { fontSize: 14 },
    cardsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    cardsCount: { fontSize: 14, fontWeight: '600' },
    cardItem: {
      padding: 16,
      borderRadius: 14,
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    cardItemContent: { flex: 1 },
    cardItemFront: { fontSize: 15, fontWeight: '600' },
    cardItemBack: { fontSize: 13, marginTop: 4 },
    cardItemExample: { fontSize: 12, marginTop: 4 },
    cardItemActions: { flexDirection: 'row', gap: 16 },
    cardItemBtn: { fontSize: 14, fontWeight: '600' },
    saveBtn: { marginTop: 24, marginBottom: 48 },
    folderModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
    folderModalBox: { width: '100%', maxWidth: 340, borderRadius: 16, padding: 24 },
    folderModalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
    folderInput: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 20 },
    folderModalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    folderModalBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
    folderModalBtnText: { color: '#fff', fontWeight: '600' },
  });
}
