/**
 * Créer - Documents premium
 * Dossiers, templates, recherche, tags, import PDF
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../contexts/ThemeContext';
import {
  loadDocumentsRoot,
  createFolder,
  createDocument,
  deleteFolder,
  deleteDocument,
  searchDocuments,
  getAllTags,
  TEMPLATES,
  type DocumentFolder,
  type DocumentItem,
} from '../services/documentStorage';

export function DocumentsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const styles = createStyles(theme);

  const [root, setRoot] = useState<DocumentFolder | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);

  const loadRoot = useCallback(async () => {
    const r = await loadDocumentsRoot();
    setRoot(r);
  }, []);

  useEffect(() => {
    loadRoot();
  }, [loadRoot]);

  const currentFolder = root ? findFolder(root, currentFolderId) : null;
  const path = root ? getBreadcrumbPath(root, currentFolderId) : [];
  const tags = root ? getAllTags(root) : [];
  const documents = root
    ? searchQuery || selectedTag
      ? searchDocuments(root, searchQuery, selectedTag ?? undefined)
      : filterDocsInFolder(root, currentFolderId)
    : [];

  const handleCreateFolder = async () => {
    if (!newName.trim()) return;
    await createFolder(currentFolderId, newName.trim());
    setNewName('');
    setShowNewFolder(false);
    loadRoot();
  };

  const handleCreateDocument = async (templateId?: string, pdfUri?: string) => {
    const name = newName.trim() || 'Sans titre';
    const doc = await createDocument(currentFolderId, name, templateId, pdfUri);
    setNewName('');
    setShowNewDoc(false);
    setShowTemplatePicker(false);
    setSelectedTemplateId(undefined);
    loadRoot();
    if (pdfUri) {
      navigation.navigate('PDFViewer', { documentId: doc.id });
    } else {
      navigation.navigate('DocumentEditor', { documentId: doc.id });
    }
  };

  const handleCreateWithTemplate = () => {
    setShowNewDoc(false);
    setShowTemplatePicker(true);
  };

  const handleImportPDFAndCreate = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!result.canceled) {
        const name = newName.trim() || result.assets[0].name || 'Document PDF';
        const doc = await createDocument(currentFolderId, name, undefined, result.assets[0].uri);
        setNewName('');
        setShowNewDoc(false);
        loadRoot();
        navigation.navigate('PDFViewer', { documentId: doc.id });
      }
    } catch {}
  };

  const handleOpenPdfOnly = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!result.canceled) {
        setShowNewDoc(false);
        navigation.navigate('PDFViewer', { pdfUri: result.assets[0].uri, documentName: result.assets[0].name });
      }
    } catch {}
  };

  const handleDeleteFolder = (folder: DocumentFolder) => {
    Alert.alert(
      'Supprimer le dossier',
      `Supprimer "${folder.name}" et tout son contenu ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: async () => {
          await deleteFolder(folder.id);
          if (currentFolderId === folder.id) setCurrentFolderId('root');
          loadRoot();
        }},
      ]
    );
  };

  const handleDeleteDocument = (doc: DocumentItem) => {
    Alert.alert('Supprimer le document', `Supprimer "${doc.name}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => {
        await deleteDocument(doc.id);
        loadRoot();
      }},
    ]);
  };

  if (!root) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
        <Text style={[styles.loading, { color: theme.colors.textSecondary }]}>Chargement…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      {/* Barre de recherche */}
      <View style={[styles.searchBar, { backgroundColor: theme.colors.surface }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: theme.colors.text }]}
          placeholder="Rechercher…"
          placeholderTextColor={theme.colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tags */}
      {tags.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagsRow} contentContainerStyle={styles.tagsContent}>
          <TouchableOpacity
            style={[styles.tag, !selectedTag && { backgroundColor: theme.colors.primary }]}
            onPress={() => setSelectedTag(null)}
          >
            <Text style={[styles.tagText, { color: !selectedTag ? '#fff' : theme.colors.textSecondary }]}>Tous</Text>
          </TouchableOpacity>
          {tags.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, selectedTag === tag && { backgroundColor: theme.colors.primary }]}
              onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}
            >
              <Text style={[styles.tagText, { color: selectedTag === tag ? '#fff' : theme.colors.textSecondary }]}>{tag}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Breadcrumb */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.breadcrumb} contentContainerStyle={styles.breadcrumbContent}>
        <TouchableOpacity style={styles.breadcrumbItem} onPress={() => setCurrentFolderId('root')}>
          <Text style={[styles.breadcrumbText, { color: theme.colors.primary }]}>📁 Racine</Text>
        </TouchableOpacity>
        {path.map((f) => (
          <View key={f.id} style={styles.breadcrumbRow}>
            <Text style={[styles.breadcrumbSep, { color: theme.colors.textSecondary }]}> › </Text>
            <TouchableOpacity style={styles.breadcrumbItem} onPress={() => setCurrentFolderId(f.id)}>
              <Text style={[styles.breadcrumbText, { color: theme.colors.text }]}>{f.name}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.questionsCard, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary + '40' }]}
          onPress={() => navigation.navigate('Questions')}
        >
          <Text style={styles.questionsIcon}>❓</Text>
          <View style={styles.questionsContent}>
            <Text style={[styles.questionsTitle, { color: theme.colors.text }]}>Questions du jeu</Text>
            <Text style={[styles.questionsDesc, { color: theme.colors.textSecondary }]}>
              Crée des questions pour Brain Blast Révision
            </Text>
          </View>
          <Text style={[styles.questionsArrow, { color: theme.colors.primary }]}>→</Text>
        </TouchableOpacity>

        {!searchQuery && !selectedTag && currentFolder?.children.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.item, { backgroundColor: theme.colors.surface }]}
            onPress={() => setCurrentFolderId(f.id)}
            onLongPress={() => handleDeleteFolder(f)}
          >
            <Text style={styles.itemIcon}>📁</Text>
            <Text style={[styles.itemLabel, { color: theme.colors.text }]}>{f.name}</Text>
            <Text style={[styles.itemArrow, { color: theme.colors.textSecondary }]}>→</Text>
          </TouchableOpacity>
        ))}

        {documents.map((d) => (
          <TouchableOpacity
            key={d.id}
            style={[styles.item, { backgroundColor: theme.colors.surface }]}
            onPress={() => {
              if (d.content.pdfUri) {
                navigation.navigate('PDFViewer', { documentId: d.id });
              } else {
                navigation.navigate('DocumentEditor', { documentId: d.id });
              }
            }}
            onLongPress={() => handleDeleteDocument(d)}
          >
            <Text style={styles.itemIcon}>{d.content.pdfUri ? '📄' : '📝'}</Text>
            <View style={styles.itemContent}>
              <Text style={[styles.itemLabel, { color: theme.colors.text }]}>{d.name}</Text>
              {d.tags.length > 0 && (
                <View style={styles.itemTags}>
                  {d.tags.slice(0, 3).map((t) => (
                    <View key={t} style={[styles.itemTag, { backgroundColor: theme.colors.primary + '20' }]}>
                      <Text style={[styles.itemTagText, { color: theme.colors.primary }]}>{t}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
            <Text style={[styles.itemArrow, { color: theme.colors.textSecondary }]}>→</Text>
          </TouchableOpacity>
        ))}

        {(!searchQuery && !selectedTag && !currentFolder?.children?.length && !currentFolder?.documents?.length) && (
          <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>
            Vide. Crée un dossier ou un document.
          </Text>
        )}
        {documents.length === 0 && (searchQuery || selectedTag) && (
          <Text style={[styles.empty, { color: theme.colors.textSecondary }]}>
            Aucun résultat.
          </Text>
        )}
      </ScrollView>

      {/* FAB */}
      <View style={[styles.fabRow, { backgroundColor: theme.colors.background }]}>
        <TouchableOpacity style={[styles.fab, { backgroundColor: theme.colors.primary }]} onPress={() => { setNewName(''); setShowNewFolder(true); }}>
          <Text style={styles.fabText}>+ Dossier</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.fab, { backgroundColor: theme.colors.primary }]} onPress={() => { setNewName(''); setShowNewDoc(true); }}>
          <Text style={styles.fabText}>+ Document</Text>
        </TouchableOpacity>
      </View>

      {/* Modal nouveau dossier */}
      <Modal visible={showNewFolder} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Nouveau dossier</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Nom du dossier"
              placeholderTextColor={theme.colors.textSecondary}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => setShowNewFolder(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]} onPress={handleCreateFolder}>
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal nouveau document */}
      <Modal visible={showNewDoc} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Nouveau document</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Nom du document"
              placeholderTextColor={theme.colors.textSecondary}
              value={newName}
              onChangeText={setNewName}
              autoFocus
            />
            <TouchableOpacity style={[styles.templateLink, { borderColor: theme.colors.primary }]} onPress={handleCreateWithTemplate}>
              <Text style={[styles.templateLinkText, { color: theme.colors.primary }]}>📋 Choisir un template</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.importPdfLink, { borderColor: theme.colors.primary }]} onPress={handleImportPDFAndCreate}>
              <Text style={[styles.importPdfLinkText, { color: theme.colors.primary }]}>📄 Importer un PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.openPdfLink, { borderColor: theme.colors.border }]} onPress={handleOpenPdfOnly}>
              <Text style={[styles.openPdfLinkText, { color: theme.colors.textSecondary }]}>👁 Ouvrir un PDF (visionneuse)</Text>
            </TouchableOpacity>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => setShowNewDoc(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => handleCreateDocument()}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal choix template */}
      <Modal visible={showTemplatePicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.templateModal, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Choisir un template</Text>
            <ScrollView style={styles.templateList}>
              {TEMPLATES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.templateCard, selectedTemplateId === t.id && { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}
                  onPress={() => setSelectedTemplateId(t.id)}
                >
                  <Text style={styles.templateIcon}>{t.icon}</Text>
                  <Text style={[styles.templateName, { color: theme.colors.text }]}>{t.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtn} onPress={() => { setShowTemplatePicker(false); setShowNewDoc(true); }}>
                <Text style={{ color: theme.colors.textSecondary }}>Retour</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => handleCreateDocument(selectedTemplateId)}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Créer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function findFolder(root: DocumentFolder, id: string): DocumentFolder | null {
  if (root.id === id) return root;
  for (const c of root.children) {
    const f = findFolder(c, id);
    if (f) return f;
  }
  return null;
}

function getBreadcrumbPath(root: DocumentFolder, targetId: string): DocumentFolder[] {
  if (root.id === targetId) return [];
  for (const c of root.children) {
    if (c.id === targetId) return [c];
    const childPath = getBreadcrumbPath(c, targetId);
    if (childPath.length > 0) return [c, ...childPath];
  }
  return [];
}

function filterDocsInFolder(root: DocumentFolder, folderId: string): DocumentItem[] {
  const folder = findFolder(root, folderId);
  return folder?.documents ?? [];
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    loading: { textAlign: 'center', marginTop: 48, fontSize: 16 },
    searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12, marginBottom: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
    searchIcon: { fontSize: 18, marginRight: 10 },
    searchInput: { flex: 1, fontSize: 16 },
    tagsRow: { maxHeight: 44, marginBottom: 8 },
    tagsContent: { paddingHorizontal: 16, gap: 8, flexDirection: 'row', alignItems: 'center' },
    tag: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
    tagText: { fontSize: 12, fontWeight: '600' },
    breadcrumb: { maxHeight: 48, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    breadcrumbContent: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
    breadcrumbRow: { flexDirection: 'row', alignItems: 'center' },
    breadcrumbItem: { paddingHorizontal: 4 },
    breadcrumbText: { fontSize: 14, fontWeight: '600' },
    breadcrumbSep: { fontSize: 14 },
    list: { flex: 1 },
    listContent: { padding: 16, paddingBottom: 100 },
    questionsCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 14,
      marginBottom: 16,
      borderWidth: 1,
    },
    questionsIcon: { fontSize: 28, marginRight: 14 },
    questionsContent: { flex: 1 },
    questionsTitle: { fontSize: 16, fontWeight: '700' },
    questionsDesc: { fontSize: 13, marginTop: 2 },
    questionsArrow: { fontSize: 20, fontWeight: '600' },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderRadius: 14,
      marginBottom: 10,
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 }, android: { elevation: 3 } }),
    },
    itemIcon: { fontSize: 26, marginRight: 14 },
    itemContent: { flex: 1 },
    itemLabel: { fontSize: 16, fontWeight: '600' },
    itemTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
    itemTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    itemTagText: { fontSize: 11, fontWeight: '600' },
    itemArrow: { fontSize: 18 },
    empty: { textAlign: 'center', marginTop: 32, fontSize: 15 },
    fabRow: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 12,
      padding: 16,
      paddingBottom: 32,
    },
    fab: { paddingHorizontal: 22, paddingVertical: 14, borderRadius: 14 },
    fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
    modalBox: { width: '100%', maxWidth: 360, borderRadius: 20, padding: 24 },
    modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
    input: { borderWidth: 1, borderRadius: 14, padding: 16, fontSize: 16, marginBottom: 16 },
    templateLink: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 10 },
    templateLinkText: { fontSize: 15, fontWeight: '600' },
    importPdfLink: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 10 },
    importPdfLinkText: { fontSize: 15, fontWeight: '600' },
    openPdfLink: { borderWidth: 1, borderStyle: 'solid', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 20 },
    openPdfLinkText: { fontSize: 14 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    modalBtn: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12 },
    modalBtnText: { color: '#fff', fontWeight: '600' },
    templateModal: { width: '100%', maxWidth: 360, borderRadius: 24, padding: 24, maxHeight: '70%' },
    templateList: { maxHeight: 300, marginBottom: 20 },
    templateCard: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 14, marginBottom: 10, borderWidth: 2, borderColor: 'transparent' },
    templateIcon: { fontSize: 28, marginRight: 14 },
    templateName: { fontSize: 16, fontWeight: '600' },
  });
}
