/**
 * Visionneuse PDF – Menu pages, recherche, stylo/surligneur/gomme
 * Palette complète, curseur épaisseur, outils corrigés
 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Share,
  Alert,
  ScrollView,
  Linking,
  TextInput,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../contexts/ThemeContext';
import {
  getDocumentById,
  updateDocument,
  generateId,
  type DocumentItem,
  type PdfPageAnnotation,
  type PdfStroke,
} from '../services/documentStorage';

const PDF_JS_VERSION = '3.11.174';
const PDF_JS_CDN = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}`;

const FULL_PALETTE = [
  '#000000', '#1E293B', '#334155', '#475569', '#64748B', '#94A3B8',
  '#FFFFFF', '#F8FAFC', '#F1F5F9', '#E2E8F0',
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16', '#22C55E',
  '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899', '#F43F5E',
  'rgba(250,204,21,0.5)', 'rgba(34,197,94,0.5)', 'rgba(59,130,246,0.5)',
  'rgba(236,72,153,0.5)', 'rgba(251,146,60,0.5)',
];

async function getPdfBase64(uri: string): Promise<string> {
  if (Platform.OS === 'web') {
    try {
      if (uri.startsWith('data:')) {
        const m = uri.match(/base64,(.+)/);
        return m ? m[1].replace(/\s/g, '') : '';
      }
      const res = await fetch(uri);
      const blob = await res.blob();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const data = (reader.result as string) || '';
          resolve(data.replace(/^data:application\/pdf;base64,/, '').replace(/\s/g, ''));
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      return '';
    }
  }
  const FileSystem = await import('expo-file-system/legacy');
  const { EncodingType, cacheDirectory, copyAsync, deleteAsync } = FileSystem;
  let readUri = uri;
  if (Platform.OS === 'android' && uri.startsWith('content://')) {
    const tempPath = `${cacheDirectory}temp-pdf-${Date.now()}.pdf`;
    await copyAsync({ from: uri, to: tempPath });
    readUri = tempPath;
  }
  try {
    const base64 = await FileSystem.readAsStringAsync(readUri, {
      encoding: EncodingType.Base64,
    });
    return base64.replace(/^data:application\/pdf;base64,/, '').replace(/\s/g, '');
  } finally {
    if (readUri !== uri) {
      try { await deleteAsync(readUri, { idempotent: true }); } catch {}
    }
  }
}

function buildPdfHtml(
  base64: string,
  bgColor: string,
  annotations: PdfPageAnnotation[],
  darkMode: boolean
): string {
  const safeBase64 = base64.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '').replace(/\r/g, '');
  const annotationsJson = JSON.stringify(annotations).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  const pageBg = darkMode ? '#374151' : 'white';
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=4.0, user-scalable=yes">
  <script src="${PDF_JS_CDN}/pdf.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; min-height: 100%; background: ${bgColor}; -webkit-text-size-adjust: none; }
    body { display: flex; flex-direction: column; align-items: center; padding: 16px; padding-bottom: 80px; }
    .page-wrap { position: relative; margin-bottom: 16px; }
    .pdf-canvas { display: block; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.15); }
    .draw-canvas { position: absolute; top: 0; left: 0; pointer-events: auto; touch-action: none; border-radius: 8px; }
    #loading { padding: 32px; color: #64748B; font-size: 16px; }
    #error { padding: 24px; color: #EF4444; font-size: 15px; text-align: center; }
  </style>
</head>
<body>
  <div id="pdf-container"><div id="loading">Chargement…</div></div>
  <script>
    var annotations = ${annotationsJson};
    pdfjsLib.GlobalWorkerOptions.workerSrc = '${PDF_JS_CDN}/pdf.worker.min.js';
    
    window.pdfTool = { type: 'pen', color: '#1E293B', width: 2 };
    window.setPdfTool = function(type, color, width) {
      window.pdfTool = { type: type, color: color, width: width || 2 };
    };
    
    function getStrokesForPage(i) {
      var a = annotations.find(function(x) { return x.pageIndex === i; });
      return a ? a.strokes : [];
    }
    
    function drawStrokesOnCanvas(ctx, strokes, w, h) {
      strokes.forEach(function(s) {
        if (!s.points || s.points.length < 2) return;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = (s.type === 'highlighter' || s.color.indexOf('rgba') === 0) ? 0.6 : 1;
        ctx.beginPath();
        ctx.moveTo(s.points[0].x * w, s.points[0].y * h);
        for (var i = 1; i < s.points.length; i++) {
          ctx.lineTo(s.points[i].x * w, s.points[i].y * h);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
    }
    
    function setupDrawing(canvas, pageIndex) {
      var ctx = canvas.getContext('2d', { alpha: true });
      var strokes = getStrokesForPage(pageIndex);
      var currentStroke = null;
      
      function redraw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawStrokesOnCanvas(ctx, strokes, canvas.width, canvas.height);
        if (currentStroke) {
          ctx.strokeStyle = currentStroke.color;
          ctx.lineWidth = currentStroke.width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.globalAlpha = (currentStroke.type === 'highlighter' || currentStroke.color.indexOf('rgba') === 0) ? 0.6 : 1;
          ctx.beginPath();
          ctx.moveTo(currentStroke.points[0].x * canvas.width, currentStroke.points[0].y * canvas.height);
          for (var i = 1; i < currentStroke.points.length; i++) {
            ctx.lineTo(currentStroke.points[i].x * canvas.width, currentStroke.points[i].y * canvas.height);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      
      function getCoords(e) {
        var rect = canvas.getBoundingClientRect();
        var touch = e.touches ? e.touches[0] : e;
        return {
          x: Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width)),
          y: Math.max(0, Math.min(1, (touch.clientY - rect.top) / rect.height))
        };
      }
      
      canvas.addEventListener('touchstart', function(e) {
        e.preventDefault();
        var t = window.pdfTool;
        var c = getCoords(e);
        currentStroke = { id: 's' + Date.now(), points: [c], color: t.color, width: t.width, type: t.type };
      });
      canvas.addEventListener('touchmove', function(e) {
        e.preventDefault();
        if (currentStroke) {
          var c = getCoords(e);
          currentStroke.points.push(c);
          redraw();
        }
      });
      canvas.addEventListener('touchend', function(e) {
        e.preventDefault();
        if (currentStroke && currentStroke.points.length > 1) {
          strokes.push(currentStroke);
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'stroke',
              pageIndex: pageIndex,
              stroke: currentStroke
            }));
          }
        }
        currentStroke = null;
      });
      
      redraw();
    }
    
    async function loadPDF() {
      var container = document.getElementById('pdf-container');
      var loadingEl = document.getElementById('loading');
      try {
        var pdfData = atob('${safeBase64}');
        var typedArray = new Uint8Array(pdfData.length);
        for (var i = 0; i < pdfData.length; i++) typedArray[i] = pdfData.charCodeAt(i);
        
        var loadingTask = pdfjsLib.getDocument({ data: typedArray });
        var pdf = await loadingTask.promise;
        loadingEl.remove();
        
        var viewportWidth = Math.min(document.body.clientWidth - 32, 600);
        var pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        
        for (var pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          var page = await pdf.getPage(pageNum);
          var viewport = page.getViewport({ scale: 1 });
          var baseScale = viewportWidth / viewport.width;
          var qualityScale = baseScale * Math.max(pixelRatio, 1.5);
          var scaledViewport = page.getViewport({ scale: qualityScale });
          
          var wrap = document.createElement('div');
          wrap.className = 'page-wrap';
          wrap.dataset.page = pageNum - 1;
          wrap.style.width = viewportWidth + 'px';
          wrap.style.height = (viewportWidth * viewport.height / viewport.width) + 'px';
          
          var pdfCanvas = document.createElement('canvas');
          pdfCanvas.className = 'pdf-canvas';
          var pdfCtx = pdfCanvas.getContext('2d', { alpha: false });
          pdfCanvas.width = scaledViewport.width;
          pdfCanvas.height = scaledViewport.height;
          pdfCanvas.style.width = viewportWidth + 'px';
          pdfCanvas.style.height = wrap.style.height;
          pdfCtx.fillStyle = '${pageBg}';
          pdfCtx.fillRect(0, 0, pdfCanvas.width, pdfCanvas.height);
          pdfCtx.imageSmoothingEnabled = true;
          pdfCtx.imageSmoothingQuality = 'high';
          await page.render({ canvasContext: pdfCtx, viewport: scaledViewport, background: '${pageBg}' }).promise;
          
          var drawCanvas = document.createElement('canvas');
          drawCanvas.className = 'draw-canvas';
          drawCanvas.width = viewportWidth;
          drawCanvas.height = parseInt(wrap.style.height);
          drawCanvas.style.width = viewportWidth + 'px';
          drawCanvas.style.height = wrap.style.height;
          
          wrap.appendChild(pdfCanvas);
          wrap.appendChild(drawCanvas);
          container.appendChild(wrap);
          
          setupDrawing(drawCanvas, pageNum - 1);
        }
        
        window.pdfDoc = pdf;
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'loaded', pages: pdf.numPages }));
        }
      } catch (err) {
        loadingEl.remove();
        var errDiv = document.createElement('div');
        errDiv.id = 'error';
        errDiv.textContent = 'Erreur: ' + (err.message || 'Impossible de charger le PDF');
        container.appendChild(errDiv);
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'error', message: err.message }));
        }
      }
    }
    loadPDF();
  </script>
</body>
</html>`;
}

type ToolType = 'pen' | 'highlighter' | 'eraser';

const DRAWER_WIDTH = 280;

export function PDFViewerScreen() {
  const { theme } = useTheme();
  const route = useRoute();
  const navigation = useNavigation();
  const webViewRef = useRef<WebView>(null);
  const documentId = (route.params as { documentId?: string })?.documentId ?? '';
  const pdfUriParam = (route.params as { pdfUri?: string })?.pdfUri;
  const documentNameParam = (route.params as { documentName?: string })?.documentName;

  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [webViewSource, setWebViewSource] = useState<{ html: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tool, setTool] = useState<ToolType>('pen');
  const [color, setColor] = useState('#1E293B');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [darkMode, setDarkMode] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [annotations, setAnnotations] = useState<PdfPageAnnotation[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ page: number }[]>([]);
  const [searchDone, setSearchDone] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pdfUri = pdfUriParam ?? (doc?.content as { pdfUri?: string })?.pdfUri;
  const canEdit = !!documentId && !!pdfUri;

  const loadPdf = useCallback(async () => {
    if (!documentId && !pdfUriParam) {
      setError('Aucun document à afficher');
      setLoading(false);
      return;
    }
    let uri = pdfUriParam;
    if (documentId) {
      const d = await getDocumentById(documentId);
      if (!d) {
        setError('Document introuvable');
        setLoading(false);
        return;
      }
      setDoc(d);
      uri = d.content?.pdfUri ?? uri;
      setAnnotations((d.content as { pdfAnnotations?: PdfPageAnnotation[] })?.pdfAnnotations ?? []);
    } else {
      setAnnotations([]);
    }
    if (!uri) {
      setError('Ce document n\'a pas de fichier PDF associé');
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const base64 = await getPdfBase64(uri);
      const bgColor = darkMode ? '#1F2937' : (theme.colors.surfaceMuted || '#F1F5F9');
      const html = buildPdfHtml(base64, bgColor, annotations, darkMode);
      setWebViewSource({ html });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de lire le fichier PDF');
    } finally {
      setLoading(false);
    }
  }, [documentId, pdfUriParam, darkMode, theme.colors.surfaceMuted]);

  useEffect(() => { loadPdf(); }, [loadPdf]);

  useEffect(() => {
    Animated.timing(drawerAnim, {
      toValue: drawerOpen ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [drawerOpen, drawerAnim]);

  const saveAnnotations = useCallback(
    (newAnnotations: PdfPageAnnotation[]) => {
      if (!documentId) return;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await updateDocument(documentId, {
            content: { ...doc?.content, pdfAnnotations: newAnnotations } as any,
          });
        } catch {}
        saveTimeoutRef.current = null;
      }, 500);
    },
    [documentId, doc?.content]
  );

  const injectTool = useCallback(() => {
    const type = tool === 'eraser' ? 'pen' : tool;
    const c = tool === 'eraser' ? (darkMode ? '#374151' : '#FFFFFF') : color;
    const w = tool === 'eraser' ? 20 : (tool === 'highlighter' ? Math.max(16, strokeWidth * 4) : strokeWidth);
    webViewRef.current?.injectJavaScript(
      `if(window.setPdfTool)window.setPdfTool('${type}','${c}',${w});true;`
    );
  }, [tool, color, strokeWidth, darkMode]);

  useEffect(() => {
    if (webViewSource) injectTool();
  }, [webViewSource, injectTool]);

  useEffect(() => {
    injectTool();
  }, [tool, color, strokeWidth, injectTool]);

  const handleShare = async () => {
    if (!pdfUri) return;
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(pdfUri, { mimeType: 'application/pdf', dialogTitle: doc?.name ?? documentNameParam ?? 'Partager le PDF' });
      } else {
        await Share.share({ url: pdfUri, message: doc?.name ?? documentNameParam ?? 'PDF' });
      }
    } catch {
      Alert.alert('Erreur', 'Impossible de partager le fichier');
    }
  };

  const handleOpenExternal = async () => {
    if (!pdfUri) return;
    try {
      const canOpen = await Linking.canOpenURL(pdfUri);
      if (canOpen) await Linking.openURL(pdfUri);
      else Alert.alert('Erreur', 'Impossible d\'ouvrir le fichier');
    } catch {
      Alert.alert('Erreur', 'Impossible d\'ouvrir le fichier');
    }
  };

  const scrollToPage = (page: number) => {
    webViewRef.current?.injectJavaScript(
      `var el=document.querySelectorAll('.page-wrap')[${page}];if(el)el.scrollIntoView({behavior:'smooth'});true;`
    );
    setDrawerOpen(false);
  };

  const doSearch = useCallback(() => {
    if (!searchQuery.trim()) return;
    setSearchDone(false);
    const q = searchQuery.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    webViewRef.current?.injectJavaScript(`
      (async function(){
        if(!window.pdfDoc||!window.ReactNativeWebView)return;
        var q='${q}'.toLowerCase();
        var results=[];
        for(var p=1;p<=window.pdfDoc.numPages;p++){
          try{
            var page=await window.pdfDoc.getPage(p);
            var content=await page.getTextContent();
            var str='';
            content.items.forEach(function(it){ str+=(it.str||''); });
            if(str.toLowerCase().indexOf(q)!==-1)results.push({page:p-1});
          }catch(e){}
        }
        window.ReactNativeWebView.postMessage(JSON.stringify({type:'searchResults',results:results}));
      })();
      true;
    `);
  }, [searchQuery]);

  const handleWebViewMessage = (event: { nativeEvent: { data: string } }) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'error') setError(data.message || 'Erreur d\'affichage');
      if (data.type === 'loaded') {
        setTotalPages(data.pages || 1);
        setTimeout(() => injectTool(), 300);
      }
      if (data.type === 'searchResults') {
        setSearchResults(data.results || []);
        setSearchDone(true);
      }
      if (data.type === 'stroke' && data.pageIndex !== undefined && data.stroke) {
        const stroke = data.stroke as PdfStroke;
        stroke.id = stroke.id || generateId();
        setAnnotations((prev) => {
          const byPage = [...prev];
          let page = byPage.find((a) => a.pageIndex === data.pageIndex);
          if (!page) {
            page = { pageIndex: data.pageIndex, strokes: [] };
            byPage.push(page);
            byPage.sort((a, b) => a.pageIndex - b.pageIndex);
          }
          page.strokes = [...page.strokes, stroke];
          saveAnnotations(byPage);
          return byPage;
        });
      }
    } catch {}
  };

  const styles = createStyles(theme);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>Préparation du PDF…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !webViewSource) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.errorIcon}>📄</Text>
          <Text style={[styles.errorText, { color: theme.colors.text }]}>{error}</Text>
          <TouchableOpacity style={[styles.retryBtn, { backgroundColor: theme.colors.primary }]} onPress={() => { setLoading(true); setError(null); loadPdf(); }}>
            <Text style={styles.retryBtnText}>Réessayer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={{ color: theme.colors.textSecondary }}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const drawerTranslate = drawerAnim.interpolate({ inputRange: [0, 1], outputRange: [-DRAWER_WIDTH, 0] });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <View style={[styles.toolbar, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.toolbarBtn} activeOpacity={0.7}>
          <Text style={[styles.toolbarIcon, { color: theme.colors.primary }]}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setDrawerOpen(true)} style={styles.toolbarBtn} activeOpacity={0.7}>
          <Text style={styles.toolbarIcon}>📑</Text>
          <Text style={[styles.toolbarLabel, { color: theme.colors.text }]}>Pages</Text>
        </TouchableOpacity>
        <Text style={[styles.toolbarTitle, { color: theme.colors.text }]} numberOfLines={1}>
          {doc?.name ?? documentNameParam ?? 'PDF'}
        </Text>
        <View style={styles.toolbarRight}>
          <TouchableOpacity onPress={() => setShowSearch((s) => !s)} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>🔍</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDarkMode((d) => !d)} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>↗</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleOpenExternal} style={styles.iconBtn}>
            <Text style={styles.iconBtnText}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showSearch && (
        <View style={[styles.searchBar, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <TextInput
            style={[styles.searchInput, { color: theme.colors.text, backgroundColor: theme.colors.background }]}
            placeholder="Rechercher un mot…"
            placeholderTextColor={theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={doSearch}
            returnKeyType="search"
            autoFocus
          />
          <TouchableOpacity style={[styles.searchBtn, { backgroundColor: theme.colors.primary }]} onPress={doSearch}>
            <Text style={styles.searchBtnText}>OK</Text>
          </TouchableOpacity>
        </View>
      )}

      {showSearch && searchResults.length > 0 && (
        <ScrollView horizontal style={styles.searchResults} contentContainerStyle={styles.searchResultsContent}>
          {searchResults.map((r, i) => (
            <TouchableOpacity key={i} style={[styles.searchResultItem, { backgroundColor: theme.colors.primary + '30' }]} onPress={() => scrollToPage(r.page)}>
              <Text style={[styles.searchResultText, { color: theme.colors.primary }]}>Page {r.page + 1}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      {showSearch && searchDone && searchResults.length === 0 && (
        <View style={[styles.searchEmpty, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.searchEmptyText, { color: theme.colors.textSecondary }]}>Aucun résultat pour « {searchQuery} »</Text>
        </View>
      )}

      {canEdit && (
        <View style={[styles.editBar, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.toolRow}>
            <TouchableOpacity style={[styles.toolBtn, tool === 'pen' && styles.toolBtnActive]} onPress={() => { setTool('pen'); setShowColorPicker(true); injectTool(); }}>
              <Text style={styles.toolBtnText}>✏️</Text>
              <Text style={[styles.toolBtnLabel, { color: theme.colors.textSecondary }]}>Stylo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.toolBtn, tool === 'highlighter' && styles.toolBtnActive]} onPress={() => { setTool('highlighter'); setShowColorPicker(true); injectTool(); }}>
              <Text style={styles.toolBtnText}>🖍</Text>
              <Text style={[styles.toolBtnLabel, { color: theme.colors.textSecondary }]}>Surligner</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.toolBtn, tool === 'eraser' && styles.toolBtnActive]} onPress={() => { setTool('eraser'); setShowColorPicker(false); injectTool(); }}>
              <Text style={styles.toolBtnText}>🧹</Text>
              <Text style={[styles.toolBtnLabel, { color: theme.colors.textSecondary }]}>Gomme</Text>
            </TouchableOpacity>
          </View>
          {showColorPicker && tool !== 'eraser' && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorRow} contentContainerStyle={styles.colorRowContent}>
              {FULL_PALETTE.map((hex) => (
                <TouchableOpacity
                  key={hex}
                  style={[styles.colorDot, { backgroundColor: hex }, color === hex && styles.colorDotActive]}
                  onPress={() => { setColor(hex); injectTool(); }}
                />
              ))}
            </ScrollView>
          )}
          <View style={styles.sliderRow}>
            <Text style={[styles.sliderLabel, { color: theme.colors.textSecondary }]}>Épaisseur</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sizeRow} contentContainerStyle={styles.sizeRowContent}>
              {[1, 2, 4, 6, 8, 12, 16, 20].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.sizeBtn, strokeWidth === s && styles.sizeBtnActive]}
                  onPress={() => { setStrokeWidth(s); injectTool(); }}
                >
                  <View style={[styles.sizeDot, { width: Math.min(s * 1.5, 24), height: Math.min(s * 1.5, 24), borderRadius: Math.min(s * 0.75, 12), backgroundColor: theme.colors.text }]} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[styles.sliderValue, { color: theme.colors.textSecondary }]}>{strokeWidth}px</Text>
          </View>
        </View>
      )}

      <Animated.View style={[styles.drawer, { width: DRAWER_WIDTH, transform: [{ translateX: drawerTranslate }] }]}>
        <View style={[styles.drawerContent, { backgroundColor: theme.colors.surface }]}>
          <View style={[styles.drawerHeader, { borderBottomColor: theme.colors.border }]}>
            <Text style={[styles.drawerTitle, { color: theme.colors.text }]}>Pages</Text>
            <TouchableOpacity onPress={() => setDrawerOpen(false)}>
              <Text style={[styles.drawerClose, { color: theme.colors.primary }]}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.drawerList} contentContainerStyle={styles.drawerListContent}>
            {Array.from({ length: totalPages }, (_, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.drawerItem, { backgroundColor: theme.colors.background }]}
                onPress={() => scrollToPage(i)}
              >
                <Text style={[styles.drawerItemNum, { color: theme.colors.text }]}>{i + 1}</Text>
                <Text style={[styles.drawerItemLabel, { color: theme.colors.textSecondary }]}>Page {i + 1}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Animated.View>

      {drawerOpen && (
        <TouchableOpacity style={styles.drawerOverlay} activeOpacity={1} onPress={() => setDrawerOpen(false)} />
      )}

      <WebView
        ref={webViewRef}
        source={webViewSource!}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowFileAccessFromFileURLs={Platform.OS === 'android'}
        allowUniversalAccessFromFileURLs={Platform.OS === 'android'}
        mixedContentMode="always"
        scalesPageToFit={false}
        scrollEnabled={true}
        bounces={true}
        onMessage={handleWebViewMessage}
        renderLoading={() => (
          <View style={[styles.webviewLoading, { backgroundColor: theme.colors.background }]}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.webviewLoadingText, { color: theme.colors.textSecondary }]}>Affichage…</Text>
          </View>
        )}
        startInLoadingState={true}
      />
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    loadingText: { marginTop: 16, fontSize: 16 },
    errorIcon: { fontSize: 48, marginBottom: 16 },
    errorText: { fontSize: 16, textAlign: 'center', marginBottom: 24 },
    retryBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
    retryBtnText: { color: '#fff', fontWeight: '600' },
    backBtn: { marginTop: 16 },
    toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 1 },
    toolbarBtn: { flexDirection: 'row', alignItems: 'center', padding: 8 },
    toolbarIcon: { fontSize: 20, marginRight: 4 },
    toolbarLabel: { fontSize: 14, fontWeight: '500' },
    toolbarTitle: { flex: 1, fontSize: 16, fontWeight: '600', textAlign: 'center', marginHorizontal: 8 },
    toolbarRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    iconBtn: { padding: 8 },
    iconBtnText: { fontSize: 18 },
    searchBar: { flexDirection: 'row', padding: 12, gap: 8, borderBottomWidth: 1 },
    searchInput: { flex: 1, height: 40, borderRadius: 10, paddingHorizontal: 14, fontSize: 16 },
    searchBtn: { paddingHorizontal: 16, justifyContent: 'center', borderRadius: 10 },
    searchBtnText: { color: '#fff', fontWeight: '600' },
    searchResults: { maxHeight: 44, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    searchResultsContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 8, flexDirection: 'row' },
    searchResultItem: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8 },
    searchResultText: { fontSize: 14, fontWeight: '600' },
    searchEmpty: { padding: 12, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    searchEmptyText: { fontSize: 14 },
    editBar: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1 },
    toolRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
    toolBtn: { alignItems: 'center', padding: 8, borderRadius: 10 },
    toolBtnActive: { backgroundColor: theme.colors.primary + '25' },
    toolBtnText: { fontSize: 22 },
    toolBtnLabel: { fontSize: 11, marginTop: 2 },
    colorRow: { maxHeight: 44 },
    colorRowContent: { flexDirection: 'row', gap: 10, paddingVertical: 4 },
    colorDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
    colorDotActive: { borderColor: theme.colors.primary },
    sliderRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
    sliderLabel: { fontSize: 13 },
    sizeRow: { flex: 1 },
    sizeRowContent: { flexDirection: 'row', gap: 6, alignItems: 'center' },
    sizeBtn: { padding: 6, borderRadius: 8 },
    sizeBtnActive: { backgroundColor: theme.colors.primary + '30' },
    sizeDot: {},
    sliderValue: { fontSize: 12, minWidth: 32 },
    drawer: { position: 'absolute', left: 0, top: 0, bottom: 0, zIndex: 1000, elevation: 1000 },
    drawerContent: { flex: 1 },
    drawerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
    drawerTitle: { fontSize: 18, fontWeight: '700' },
    drawerClose: { fontSize: 22, fontWeight: '300' },
    drawerList: { flex: 1 },
    drawerListContent: { padding: 12, paddingBottom: 40 },
    drawerItem: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 10, marginBottom: 8 },
    drawerItemNum: { fontSize: 18, fontWeight: '700', width: 36 },
    drawerItemLabel: { fontSize: 15 },
    drawerOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 999 },
    webview: { flex: 1, backgroundColor: 'transparent' },
    webviewLoading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
    webviewLoadingText: { marginTop: 12, fontSize: 15 },
  });
}
