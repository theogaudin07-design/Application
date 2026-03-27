/**
 * Stockage documents premium - Blocs personnalisables, PDF, images, tags
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const DOCS_ROOT_KEY = '@documents_root';

export type BlockType = 'text' | 'heading' | 'heading2' | 'heading3' | 'list' | 'listBullet' | 'quote' | 'code' | 'image' | 'divider';

export interface BlockStyle {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  padding?: number;
  marginBottom?: number;
  borderLeftColor?: string;
  borderLeftWidth?: number;
}

export interface TextFormat {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  highlight?: string;
}

export interface ContentBlock {
  id: string;
  type: BlockType;
  text?: string;
  items?: string[];
  imageUri?: string;
  style?: BlockStyle;
  format?: TextFormat;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
}

export interface StrokePoint {
  x: number;
  y: number;
}

export interface Stroke {
  id: string;
  points: StrokePoint[];
  color: string;
  width: number;
}

/** Annotation PDF : traits par page (écriture, surlignage) */
export interface PdfStroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  type: 'pen' | 'highlighter';
}

export interface PdfPageAnnotation {
  pageIndex: number;
  strokes: PdfStroke[];
}

/** Élément positionné sur la feuille (texte, autocollant, forme) */
export interface CanvasElement {
  id: string;
  type: 'text' | 'sticker' | 'shape';
  x: number;
  y: number;
  width?: number;
  height?: number;
  text?: string;
  stickerEmoji?: string;
  shapeType?: 'rect' | 'circle' | 'arrow';
  fontSize?: number;
  fontFamily?: string;
  color?: string;
}

export interface DocumentContent {
  blocks: ContentBlock[];
  elements: CanvasElement[];
  strokes: Stroke[];
  pdfUri?: string;
  pdfAnnotations?: PdfPageAnnotation[];
}

export interface DocumentItem {
  id: string;
  name: string;
  parentFolderId: string | null;
  content: DocumentContent;
  tags: string[];
  templateId?: string;
  updatedAt: string;
}

export interface DocumentFolder {
  id: string;
  name: string;
  parentFolderId: string | null;
  children: DocumentFolder[];
  documents: DocumentItem[];
}

export const AVAILABLE_FONTS = [
  { id: 'System', label: 'Système' },
  { id: 'Helvetica', label: 'Helvetica' },
  { id: 'Georgia', label: 'Georgia' },
  { id: 'Courier', label: 'Courier' },
  { id: 'Avenir', label: 'Avenir' },
  { id: 'Palatino', label: 'Palatino' },
  { id: 'Times New Roman', label: 'Times New Roman' },
  { id: 'Arial', label: 'Arial' },
] as const;

export const HIGHLIGHT_COLORS = [
  { id: 'none', label: 'Aucun', value: 'transparent' },
  { id: 'yellow', label: 'Jaune', value: 'rgba(255,235,59,0.5)' },
  { id: 'green', label: 'Vert', value: 'rgba(76,175,80,0.4)' },
  { id: 'blue', label: 'Bleu', value: 'rgba(33,150,243,0.4)' },
  { id: 'pink', label: 'Rose', value: 'rgba(233,30,99,0.4)' },
];

export const TEMPLATES = [
  {
    id: 'blank',
    name: 'Vierge',
    icon: '📄',
    blocks: [] as ContentBlock[],
  },
  {
    id: 'cours',
    name: 'Cours',
    icon: '📚',
    blocks: [
      { id: 't1', type: 'heading', text: 'Titre du cours', fontFamily: 'System', fontSize: 24, color: '#1E293B' },
      { id: 't2', type: 'text', text: 'Date : ', fontFamily: 'System', fontSize: 14, color: '#64748B' },
      { id: 't3', type: 'heading2', text: 'I. Introduction', fontFamily: 'System', fontSize: 18, color: '#1E293B' },
      { id: 't4', type: 'text', text: '', fontFamily: 'System', fontSize: 16, color: '#334155' },
      { id: 't5', type: 'heading2', text: 'II. Développement', fontFamily: 'System', fontSize: 18, color: '#1E293B' },
      { id: 't6', type: 'text', text: '', fontFamily: 'System', fontSize: 16, color: '#334155' },
      { id: 't7', type: 'heading2', text: 'III. Conclusion', fontFamily: 'System', fontSize: 18, color: '#1E293B' },
      { id: 't8', type: 'text', text: '', fontFamily: 'System', fontSize: 16, color: '#334155' },
    ] as ContentBlock[],
  },
  {
    id: 'resume',
    name: 'Résumé',
    icon: '📝',
    blocks: [
      { id: 'r1', type: 'heading', text: 'Résumé', fontFamily: 'System', fontSize: 22, color: '#1E293B' },
      { id: 'r2', type: 'text', text: 'Points clés :', fontFamily: 'System', fontSize: 16, color: '#334155' },
      { id: 'r3', type: 'listBullet', items: ['Point 1', 'Point 2', 'Point 3'], fontFamily: 'System', fontSize: 15, color: '#475569' },
      { id: 'r4', type: 'quote', text: 'Citation ou définition importante', fontFamily: 'Georgia', fontSize: 15, color: '#64748B', style: { backgroundColor: 'rgba(99,102,241,0.08)', borderLeftColor: '#6366F1', borderLeftWidth: 4, padding: 12, borderRadius: 8 } },
      { id: 'r5', type: 'text', text: '', fontFamily: 'System', fontSize: 16, color: '#334155' },
    ] as ContentBlock[],
  },
  {
    id: 'fiche',
    name: 'Fiche de révision',
    icon: '🗂️',
    blocks: [
      { id: 'f1', type: 'heading', text: 'Fiche : ', fontFamily: 'System', fontSize: 20, color: '#1E293B' },
      { id: 'f2', type: 'heading2', text: 'Définition', fontFamily: 'System', fontSize: 16, color: '#6366F1' },
      { id: 'f3', type: 'text', text: '', fontFamily: 'System', fontSize: 15, color: '#334155' },
      { id: 'f4', type: 'heading2', text: 'Exemples', fontFamily: 'System', fontSize: 16, color: '#6366F1' },
      { id: 'f5', type: 'listBullet', items: [''], fontFamily: 'System', fontSize: 14, color: '#475569' },
      { id: 'f6', type: 'heading2', text: 'À retenir', fontFamily: 'System', fontSize: 16, color: '#6366F1' },
      { id: 'f7', type: 'quote', text: '', fontFamily: 'System', fontSize: 14, color: '#475569', style: { backgroundColor: 'rgba(34,197,94,0.1)', padding: 10, borderRadius: 8 } },
    ] as ContentBlock[],
  },
];

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function getEmptyContent(): DocumentContent {
  return { blocks: [], elements: [], strokes: [] };
}

export const STICKER_EMOJIS = ['⭐', '🌟', '💡', '✅', '❌', '🔥', '💪', '📌', '🎯', '💯', '👍', '❤️', '📝', '🔴', '🟢', '🟡', '🔵', '⬜', '▪️', '✏️', '📚'];

function ensureBlock(b: any): ContentBlock {
  return {
    id: b.id ?? generateId(),
    type: b.type ?? 'text',
    text: b.text ?? '',
    items: b.items,
    imageUri: b.imageUri,
    style: b.style,
    format: b.format,
    fontFamily: b.fontFamily ?? 'System',
    fontSize: b.fontSize ?? 16,
    color: b.color ?? '#334155',
  };
}

function ensureContent(c: any): DocumentContent {
  if (!c) return getEmptyContent();
  const legacy = c.textBlocks;
  if (legacy?.length) {
    return {
      blocks: legacy.map((b: any) => ensureBlock({
        id: b.id,
        type: 'text',
        text: b.text,
        fontFamily: b.fontFamily,
        fontSize: b.fontSize,
        color: b.color,
      })),
      elements: c.elements ?? [],
      strokes: c.strokes ?? [],
      pdfUri: c.pdfUri,
      pdfAnnotations: c.pdfAnnotations ?? [],
    };
  }
  return {
    blocks: (c.blocks ?? []).map(ensureBlock),
    elements: c.elements ?? [],
    strokes: c.strokes ?? [],
    pdfUri: c.pdfUri,
    pdfAnnotations: c.pdfAnnotations ?? [],
  };
}

async function loadRoot(): Promise<DocumentFolder> {
  try {
    const raw = await AsyncStorage.getItem(DOCS_ROOT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return ensureFolderStructure(parsed);
    }
  } catch {}
  return {
    id: 'root',
    name: 'Racine',
    parentFolderId: null,
    children: [],
    documents: [],
  };
}

function ensureFolderStructure(f: any): DocumentFolder {
  return {
    id: f.id ?? 'root',
    name: f.name ?? 'Racine',
    parentFolderId: f.parentFolderId ?? null,
    children: (f.children ?? []).map(ensureFolderStructure),
    documents: (f.documents ?? []).map((d: any) => ({
      id: d.id,
      name: d.name ?? 'Sans titre',
      parentFolderId: d.parentFolderId ?? null,
      content: ensureContent(d.content),
      tags: d.tags ?? [],
      templateId: d.templateId,
      updatedAt: d.updatedAt ?? new Date().toISOString(),
    })),
  };
}

async function saveRoot(root: DocumentFolder): Promise<void> {
  await AsyncStorage.setItem(DOCS_ROOT_KEY, JSON.stringify(root));
}

export async function loadDocumentsRoot(): Promise<DocumentFolder> {
  return loadRoot();
}

export async function createFolder(parentFolderId: string, name: string): Promise<DocumentFolder> {
  const root = await loadRoot();
  const newFolder: DocumentFolder = {
    id: generateId(),
    name: name.trim() || 'Nouveau dossier',
    parentFolderId,
    children: [],
    documents: [],
  };
  const addToParent = (f: DocumentFolder): void => {
    if (f.id === parentFolderId) f.children.push(newFolder);
    else f.children.forEach((c) => addToParent(c));
  };
  addToParent(root);
  if (!root.children.some((c) => c.id === newFolder.id)) {
    root.children.push(newFolder);
    newFolder.parentFolderId = 'root';
  }
  await saveRoot(root);
  return newFolder;
}

export async function createDocument(
  parentFolderId: string,
  name: string,
  templateId?: string,
  pdfUri?: string
): Promise<DocumentItem> {
  const root = await loadRoot();
  const template = TEMPLATES.find((t) => t.id === templateId);
  const blocks = template
    ? template.blocks.map((b) => ({ ...ensureBlock(b), id: generateId() }))
    : [];
  const doc: DocumentItem = {
    id: generateId(),
    name: name.trim() || 'Sans titre',
    parentFolderId,
    content: { blocks, elements: [], strokes: [], pdfUri },
    tags: [],
    templateId,
    updatedAt: new Date().toISOString(),
  };
  const addToParent = (f: DocumentFolder): boolean => {
    if (f.id === parentFolderId) {
      f.documents.push(doc);
      return true;
    }
    return f.children.some((c) => addToParent(c));
  };
  if (!addToParent(root)) {
    root.documents.push(doc);
    doc.parentFolderId = 'root';
  }
  await saveRoot(root);
  return doc;
}

export async function updateDocument(
  docId: string,
  updates: Partial<Pick<DocumentItem, 'name' | 'content' | 'tags'>>
): Promise<void> {
  const root = await loadRoot();
  const updateInFolder = (f: DocumentFolder): boolean => {
    const idx = f.documents.findIndex((d) => d.id === docId);
    if (idx >= 0) {
      const doc = f.documents[idx];
      if (updates.content) updates.content = ensureContent(updates.content as any);
      f.documents[idx] = { ...doc, ...updates, updatedAt: new Date().toISOString() };
      return true;
    }
    return f.children.some(updateInFolder);
  };
  updateInFolder(root);
  await saveRoot(root);
}

export async function deleteFolder(folderId: string): Promise<void> {
  const root = await loadRoot();
  const remove = (f: DocumentFolder): boolean => {
    const idx = f.children.findIndex((c) => c.id === folderId);
    if (idx >= 0) {
      f.children.splice(idx, 1);
      return true;
    }
    return f.children.some(remove);
  };
  remove(root);
  await saveRoot(root);
}

export async function deleteDocument(docId: string): Promise<void> {
  const root = await loadRoot();
  const remove = (f: DocumentFolder): boolean => {
    const idx = f.documents.findIndex((d) => d.id === docId);
    if (idx >= 0) {
      f.documents.splice(idx, 1);
      return true;
    }
    return f.children.some(remove);
  };
  remove(root);
  await saveRoot(root);
}

export async function getDocumentById(docId: string): Promise<DocumentItem | null> {
  const root = await loadRoot();
  const find = (f: DocumentFolder): DocumentItem | null => {
    const d = f.documents.find((x) => x.id === docId);
    if (d) return { ...d, content: ensureContent(d.content) };
    for (const c of f.children) {
      const found = find(c);
      if (found) return found;
    }
    return null;
  };
  return find(root);
}

export function searchDocuments(root: DocumentFolder, query: string, tag?: string): DocumentItem[] {
  const q = query.toLowerCase().trim();
  const results: DocumentItem[] = [];
  const collect = (f: DocumentFolder) => {
    for (const d of f.documents) {
      const matchName = !q || d.name.toLowerCase().includes(q);
      const matchTag = !tag || d.tags.includes(tag);
      const matchContent = !q || (
        (d.content.blocks ?? []).some((b) => (b.text?.toLowerCase().includes(q)) || (b.items?.some((i) => i?.toLowerCase().includes(q))))
        || (d.content.elements ?? []).some((e) => (e.text?.toLowerCase().includes(q)))
      );
      if ((matchName || matchContent) && matchTag) results.push(d);
    }
    f.children.forEach(collect);
  };
  collect(root);
  return results;
}

export function getAllTags(root: DocumentFolder): string[] {
  const set = new Set<string>();
  const collect = (f: DocumentFolder) => {
    f.documents.forEach((d) => d.tags.forEach((t) => set.add(t)));
    f.children.forEach(collect);
  };
  collect(root);
  return Array.from(set).sort();
}
