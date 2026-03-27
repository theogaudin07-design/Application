/**
 * Éditeur unifié - Une seule feuille : dessin, texte, autocollants
 * Tout sur la même page, créativité maximale
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Dimensions,
  Switch,
  ScrollView,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { useTheme } from '../contexts/ThemeContext';
import {
  getDocumentById,
  updateDocument,
  AVAILABLE_FONTS,
  generateId,
  STICKER_EMOJIS,
  type DocumentItem,
  type CanvasElement,
  type Stroke,
  type StrokePoint,
} from '../services/documentStorage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PAPER_HEIGHT = Math.max(SCREEN_HEIGHT - 180, 600);

type ToolMode = 'draw' | 'text' | 'sticker' | 'select';

export function DocumentEditorScreen() {
  const { theme } = useTheme();
  const route = useRoute();
  const navigation = useNavigation();
  const documentId = (route.params as { documentId?: string })?.documentId ?? '';

  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [mode, setMode] = useState<ToolMode>('draw');
  const [darkMode, setDarkMode] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showFontPicker, setShowFontPicker] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedSticker, setSelectedSticker] = useState('⭐');
  const [drawColor, setDrawColor] = useState('#000000');
  const [drawWidth, setDrawWidth] = useState(3);
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState('System');
  const [textColor, setTextColor] = useState('#1E293B');

  type DocumentContent = DocumentItem['content'];
  const historyRef = useRef<DocumentContent[]>([]);
  const historyIndexRef = useRef(-1);

  const loadDoc = useCallback(async () => {
    if (!documentId) return;
    const d = await getDocumentById(documentId);
    setDoc(d ?? null);
    if (d?.content) {
      historyRef.current = [JSON.parse(JSON.stringify(d.content))];
      historyIndexRef.current = 0;
    }
  }, [documentId]);

  useEffect(() => {
    loadDoc();
  }, [loadDoc]);

  const pushHistory = useCallback(() => {
    if (!doc) return;
    const next = JSON.parse(JSON.stringify(doc.content));
    const hist = historyRef.current;
    const idx = historyIndexRef.current;
    hist.splice(idx + 1, hist.length, next);
    if (hist.length > 50) hist.shift();
    else historyIndexRef.current = hist.length - 1;
    historyRef.current = hist;
  }, [doc]);

  const undo = useCallback(() => {
    if (historyIndexRef.current <= 0 || !doc) return;
    historyIndexRef.current--;
    const prev = historyRef.current[historyIndexRef.current];
    setDoc({ ...doc, content: JSON.parse(JSON.stringify(prev)) });
    updateDocument(documentId, { content: prev }).catch(() => {});
  }, [doc, documentId]);

  const redo = useCallback(() => {
    const hist = historyRef.current;
    if (historyIndexRef.current >= hist.length - 1 || !doc) return;
    historyIndexRef.current++;
    const next = hist[historyIndexRef.current];
    setDoc({ ...doc, content: JSON.parse(JSON.stringify(next)) });
    updateDocument(documentId, { content: next }).catch(() => {});
  }, [doc, documentId]);

  const updateContent = useCallback(
    (updater: (c: DocumentContent) => DocumentContent) => {
      if (!doc) return;
      pushHistory();
      const next = updater(doc.content);
      setDoc({ ...doc, content: next });
      updateDocument(documentId, { content: next }).catch(() => {});
    },
    [doc, documentId, pushHistory]
  );

  const handleCanvasTap = useCallback(
    (x: number, y: number) => {
      if (!doc) return;
      if (mode === 'text') {
        const el: CanvasElement = {
          id: generateId(),
          type: 'text',
          x,
          y,
          width: 200,
          height: 40,
          text: '',
          fontSize,
          fontFamily,
          color: textColor,
        };
        updateContent((c) => ({
          ...c,
          elements: [...(c.elements ?? []), el],
        }));
        setSelectedElementId(el.id);
      } else if (mode === 'sticker') {
        const el: CanvasElement = {
          id: generateId(),
          type: 'sticker',
          x,
          y,
          stickerEmoji: selectedSticker,
        };
        updateContent((c) => ({
          ...c,
          elements: [...(c.elements ?? []), el],
        }));
      }
    },
    [doc, mode, selectedSticker, fontSize, fontFamily, textColor, updateContent]
  );

  const handleAddStroke = useCallback(
    (points: StrokePoint[]) => {
      if (!doc || points.length < 2) return;
      pushHistory();
      const stroke: Stroke = {
        id: generateId(),
        points,
        color: drawColor,
        width: drawWidth,
      };
      const next = {
        ...doc.content,
        strokes: [...(doc.content.strokes ?? []), stroke],
      };
      setDoc({ ...doc, content: next });
      updateDocument(documentId, { content: next }).catch(() => {});
    },
    [doc, documentId, drawColor, drawWidth, pushHistory]
  );

  const handleUpdateElement = useCallback(
    (id: string, updates: Partial<CanvasElement>) => {
      updateContent((c) => ({
        ...c,
        elements: (c.elements ?? []).map((e) => (e.id === id ? { ...e, ...updates } : e)),
      }));
    },
    [updateContent]
  );

  const handleDeleteElement = useCallback(
    (id: string) => {
      updateContent((c) => ({
        ...c,
        elements: (c.elements ?? []).filter((e) => e.id !== id),
      }));
      setSelectedElementId(null);
    },
    [updateContent]
  );

  const handleImportPDF = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
      });
      if (!result.canceled && doc) {
        updateContent((c) => ({ ...c, pdfUri: result.assets[0].uri }));
      }
    } catch {}
  }, [doc, updateContent]);

  const saveDoc = useCallback(() => {
    if (doc && documentId) updateDocument(documentId, { content: doc.content }).catch(() => {});
  }, [doc, documentId]);

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', saveDoc);
    return unsub;
  }, [navigation, saveDoc]);

  const bg = darkMode ? '#0F172A' : theme.colors.background;
  const paperBg = darkMode ? '#1E293B' : '#FFFFFF';
  const styles = createStyles(theme, darkMode);

  if (!documentId || !doc) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: bg }]} edges={['top']}>
        <Text style={[styles.loading, { color: theme.colors.textSecondary }]}>Chargement…</Text>
      </SafeAreaView>
    );
  }

  const elements = doc.content.elements ?? [];
  const strokes = doc.content.strokes ?? [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]} edges={['top']}>
      {/* Barre d'outils */}
      <View style={[styles.toolbar, { backgroundColor: paperBg }]}>
        <View style={styles.toolRow}>
          <ToolBtn icon="✏️" label="Dessin" active={mode === 'draw'} onPress={() => setMode('draw')} theme={theme} />
          <ToolBtn icon="T" label="Texte" active={mode === 'text'} onPress={() => setMode('text')} theme={theme} />
          <ToolBtn icon="⭐" label="Sticker" active={mode === 'sticker'} onPress={() => { setMode('sticker'); setShowStickerPicker(true); }} theme={theme} />
          {mode === 'draw' && (
            <>
              <View style={[styles.toolDivider, { backgroundColor: theme.colors.border }]} />
              {['#000', '#e53935', '#1e88e5', '#43a047'].map((c) => (
                <TouchableOpacity key={c} style={[styles.colorBtn, { backgroundColor: c }]} onPress={() => setDrawColor(c)} />
              ))}
            </>
          )}
          {mode === 'text' && (
            <TouchableOpacity style={styles.toolBtn} onPress={() => setShowFontPicker(true)}>
              <Text style={[styles.toolIcon, { color: theme.colors.text }]}>🔤</Text>
            </TouchableOpacity>
          )}
          <View style={[styles.toolDivider, { backgroundColor: theme.colors.border }]} />
          <View style={styles.darkRow}>
            <Text style={[styles.darkLabel, { color: theme.colors.text }]}>Nuit</Text>
            <Switch value={darkMode} onValueChange={setDarkMode} trackColor={{ false: '#cbd5e1', true: theme.colors.primary }} thumbColor="#fff" />
          </View>
          <TouchableOpacity onPress={undo}><Text style={[styles.toolIcon, { color: theme.colors.text }]}>↶</Text></TouchableOpacity>
          <TouchableOpacity onPress={redo}><Text style={[styles.toolIcon, { color: theme.colors.text }]}>↷</Text></TouchableOpacity>
        </View>
      </View>

      {doc.content.pdfUri && (
        <TouchableOpacity style={[styles.pdfBanner, { backgroundColor: theme.colors.primary + '20' }]} onPress={handleImportPDF}>
          <Text style={[styles.pdfBannerText, { color: theme.colors.primary }]}>📄 PDF importé</Text>
        </TouchableOpacity>
      )}

      {!doc.content.pdfUri && (
        <TouchableOpacity style={[styles.importPdfBtn, { borderColor: theme.colors.primary }]} onPress={handleImportPDF}>
          <Text style={[styles.importPdfText, { color: theme.colors.primary }]}>+ Importer un PDF</Text>
        </TouchableOpacity>
      )}

      {/* Feuille unique - dessin + éléments */}
      <UnifiedCanvas
        width={SCREEN_WIDTH}
        height={PAPER_HEIGHT}
        paperBg={paperBg}
        strokes={strokes}
        elements={elements}
        mode={mode}
        drawColor={drawColor}
        drawWidth={drawWidth}
        onStrokeComplete={handleAddStroke}
        onCanvasTap={handleCanvasTap}
        selectedElementId={selectedElementId}
        onSelectElement={setSelectedElementId}
        onUpdateElement={handleUpdateElement}
        onDeleteElement={handleDeleteElement}
        theme={theme}
        darkMode={darkMode}
      />

      {/* Modal autocollants */}
      <Modal visible={showStickerPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowStickerPicker(false)}>
          <View style={[styles.stickerModal, { backgroundColor: paperBg }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Choisir un autocollant</Text>
            <View style={styles.stickerGrid}>
              {STICKER_EMOJIS.map((emoji) => (
                <TouchableOpacity
                  key={emoji}
                  style={[styles.stickerItem, selectedSticker === emoji && { backgroundColor: theme.colors.primary + '30' }]}
                  onPress={() => { setSelectedSticker(emoji); setShowStickerPicker(false); }}
                >
                  <Text style={styles.stickerEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal police */}
      <Modal visible={showFontPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowFontPicker(false)}>
          <View style={[styles.fontModal, { backgroundColor: paperBg }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Police & taille</Text>
            <ScrollView style={styles.fontList}>
              {AVAILABLE_FONTS.map((f) => (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.fontItem, fontFamily === f.id && { backgroundColor: theme.colors.primary + '20' }]}
                  onPress={() => setFontFamily(f.id)}
                >
                  <Text style={[styles.fontLabel, { color: theme.colors.text }]}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={styles.fontSizeRow}>
              <Text style={[styles.fontSizeLabel, { color: theme.colors.text }]}>Taille : {fontSize}</Text>
              <TouchableOpacity onPress={() => setFontSize((s) => Math.max(10, s - 2))}>
                <Text style={[styles.fontSizeBtn, { color: theme.colors.primary }]}>−</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFontSize((s) => Math.min(72, s + 2))}>
                <Text style={[styles.fontSizeBtn, { color: theme.colors.primary }]}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function ToolBtn({ icon, active, onPress, theme }: { icon: string; label: string; active: boolean; onPress: () => void; theme: any }) {
  return (
    <TouchableOpacity
      style={[{ padding: 10, borderRadius: 10 }, active && { backgroundColor: theme.colors.primary + '25' }]}
      onPress={onPress}
    >
      <Text style={[{ fontSize: 22 }, { color: active ? theme.colors.primary : theme.colors.text }]}>{icon}</Text>
    </TouchableOpacity>
  );
}

interface UnifiedCanvasProps {
  width: number;
  height: number;
  paperBg: string;
  strokes: Stroke[];
  elements: CanvasElement[];
  mode: ToolMode;
  drawColor: string;
  drawWidth: number;
  onStrokeComplete: (points: StrokePoint[]) => void;
  onCanvasTap: (x: number, y: number) => void;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, u: Partial<CanvasElement>) => void;
  onDeleteElement: (id: string) => void;
  theme: any;
  darkMode: boolean;
}

function UnifiedCanvas({
  width,
  height,
  paperBg,
  strokes,
  elements,
  mode,
  drawColor,
  drawWidth,
  onStrokeComplete,
  onCanvasTap,
  selectedElementId,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  theme,
  darkMode,
}: UnifiedCanvasProps) {
  const pointsRef = useRef<StrokePoint[]>([]);
  const [currentPath, setCurrentPath] = useState<StrokePoint[]>([]);
  const startPosRef = useRef({ x: 0, y: 0 });
  const modeRef = useRef(mode);
  const onStrokeCompleteRef = useRef(onStrokeComplete);
  const onCanvasTapRef = useRef(onCanvasTap);
  modeRef.current = mode;
  onStrokeCompleteRef.current = onStrokeComplete;
  onCanvasTapRef.current = onCanvasTap;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX: x, locationY: y } = evt.nativeEvent;
        startPosRef.current = { x, y };
        if (modeRef.current === 'draw') {
          pointsRef.current = [{ x, y }];
          setCurrentPath([{ x, y }]);
        }
      },
      onPanResponderMove: (evt) => {
        if (modeRef.current !== 'draw') return;
        const { locationX: x, locationY: y } = evt.nativeEvent;
        pointsRef.current = [...pointsRef.current, { x, y }];
        setCurrentPath([...pointsRef.current]);
      },
      onPanResponderRelease: (evt) => {
        if (modeRef.current === 'draw') {
          if (pointsRef.current.length >= 2) onStrokeCompleteRef.current([...pointsRef.current]);
          pointsRef.current = [];
          setCurrentPath([]);
        } else if (modeRef.current === 'text' || modeRef.current === 'sticker') {
          const start = startPosRef.current;
          const { locationX: x, locationY: y } = evt.nativeEvent;
          const moved = Math.abs(x - start.x) + Math.abs(y - start.y);
          if (moved < 15) onCanvasTapRef.current(start.x, start.y);
        }
      },
    })
  ).current;

  const pathFromPoints = (points: StrokePoint[]) => {
    if (points.length < 2) return null;
    const valid = points.filter((p) => typeof p.x === 'number' && typeof p.y === 'number' && !Number.isNaN(p.x) && !Number.isNaN(p.y));
    if (valid.length < 2) return null;
    const path = Skia.Path.Make();
    path.moveTo(valid[0].x, valid[0].y);
    for (let i = 1; i < valid.length; i++) path.lineTo(valid[i].x, valid[i].y);
    return path;
  };

  const styles = createStyles(theme, darkMode);

  return (
    <View style={[styles.paper, { width, height, backgroundColor: paperBg }]} collapsable={false} {...panResponder.panHandlers}>
        <Canvas style={StyleSheet.absoluteFill}>
          {strokes.map((s) => {
            const p = pathFromPoints(s.points);
            return p ? (
              <Path key={s.id} path={p} color={s.color} style="stroke" strokeWidth={s.width} strokeCap="round" strokeJoin="round" />
            ) : null;
          })}
          {currentPath.length >= 2 && (() => {
            const p = pathFromPoints(currentPath);
            return p ? (
              <Path path={p} color={drawColor} style="stroke" strokeWidth={drawWidth} strokeCap="round" strokeJoin="round" />
            ) : null;
          })()}
        </Canvas>

        {elements.map((el) => {
          const isSelected = selectedElementId === el.id;
          const bgColor = el.type === 'text' ? (darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.04)') : 'transparent';
          return (
            <View
              key={el.id}
              style={[
                styles.elementWrap,
                { left: el.x, top: el.y, backgroundColor: bgColor, borderColor: isSelected ? theme.colors.primary : 'transparent' },
              ]}
              onStartShouldSetResponder={() => true}
              onResponderGrant={() => onSelectElement(el.id)}
            >
              {el.type === 'text' ? (
                <TextInput
                  style={[
                    styles.elementText,
                    { color: el.color ?? theme.colors.text, fontSize: el.fontSize ?? 16, fontFamily: el.fontFamily === 'System' ? undefined : el.fontFamily },
                  ]}
                  value={el.text ?? ''}
                  onChangeText={(t) => onUpdateElement(el.id, { text: t })}
                  placeholder="Écrire…"
                  placeholderTextColor={theme.colors.textMuted}
                  multiline
                />
              ) : (
                <Text style={styles.stickerEmoji}>{el.stickerEmoji ?? '⭐'}</Text>
              )}
              {isSelected && (
                <TouchableOpacity style={[styles.deleteElementBtn, { backgroundColor: theme.colors.error }]} onPress={() => onDeleteElement(el.id)}>
                  <Text style={styles.deleteElementText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }, darkMode: boolean) {
  return StyleSheet.create({
    container: { flex: 1 },
    loading: { textAlign: 'center', marginTop: 48 },
    toolbar: { padding: 10 },
    toolRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
    toolBtn: { padding: 10, borderRadius: 10 },
    toolIcon: { fontSize: 22 },
    toolDivider: { width: 1, height: 24, marginHorizontal: 4 },
    colorBtn: { width: 28, height: 28, borderRadius: 14 },
    darkRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    darkLabel: { fontSize: 12 },
    pdfBanner: { padding: 10, marginHorizontal: 16, marginBottom: 8, borderRadius: 10 },
    pdfBannerText: { fontSize: 14, fontWeight: '600' },
    importPdfBtn: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 10, padding: 10, marginHorizontal: 16, marginBottom: 8, alignItems: 'center' },
    importPdfText: { fontSize: 14, fontWeight: '600' },
    paper: {
      flex: 1,
      marginHorizontal: 16,
      borderRadius: 12,
      overflow: 'hidden',
      ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }, android: { elevation: 6 } }),
    },
    elementWrap: {
      position: 'absolute',
      minWidth: 80,
      minHeight: 36,
      padding: 8,
      borderRadius: 8,
      borderWidth: 2,
    },
    elementText: { minWidth: 150, minHeight: 32 },
    stickerEmoji: { fontSize: 32 },
    deleteElementBtn: { position: 'absolute', top: -8, right: -8, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    deleteElementText: { color: '#fff', fontSize: 18, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
    stickerModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
    stickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    stickerItem: { padding: 12, borderRadius: 12 },
    fontModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '50%' },
    fontList: { maxHeight: 180, marginBottom: 16 },
    fontItem: { padding: 12, borderRadius: 10, marginBottom: 4 },
    fontLabel: { fontSize: 16 },
    fontSizeRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    fontSizeLabel: { fontSize: 15 },
    fontSizeBtn: { fontSize: 24, fontWeight: '700', paddingHorizontal: 16 },
  });
}
