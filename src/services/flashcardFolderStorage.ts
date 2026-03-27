/**
 * Stockage des dossiers pour organiser les decks de flashcards
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const FOLDERS_KEY = '@flashcard_folders';

export interface FlashcardFolder {
  id: string;
  name: string;
  parentId: string | null;
  children: FlashcardFolder[];
}

const DEFAULT_ROOT: FlashcardFolder = {
  id: 'root',
  name: 'Racine',
  parentId: null,
  children: [],
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function ensureFolder(f: any): FlashcardFolder {
  return {
    id: f.id ?? generateId(),
    name: f.name ?? 'Dossier',
    parentId: f.parentId ?? null,
    children: (f.children ?? []).map(ensureFolder),
  };
}

export async function loadFlashcardFolders(): Promise<FlashcardFolder> {
  try {
    const raw = await AsyncStorage.getItem(FOLDERS_KEY);
    if (raw) return ensureFolder(JSON.parse(raw));
  } catch {}
  return { ...DEFAULT_ROOT, children: [] };
}

async function saveFolders(root: FlashcardFolder): Promise<void> {
  await AsyncStorage.setItem(FOLDERS_KEY, JSON.stringify(root));
}

function findFolder(root: FlashcardFolder, id: string): FlashcardFolder | null {
  if (root.id === id) return root;
  for (const c of root.children) {
    const f = findFolder(c, id);
    if (f) return f;
  }
  return null;
}

export async function createFlashcardFolder(parentId: string, name: string): Promise<FlashcardFolder> {
  const root = await loadFlashcardFolders();
  const newFolder: FlashcardFolder = {
    id: generateId(),
    name: name.trim() || 'Nouveau dossier',
    parentId,
    children: [],
  };

  const addToParent = (f: FlashcardFolder): boolean => {
    if (f.id === parentId) {
      f.children.push(newFolder);
      return true;
    }
    return f.children.some((c) => addToParent(c));
  };
  if (!addToParent(root)) {
    root.children.push(newFolder);
    newFolder.parentId = 'root';
  }
  await saveFolders(root);
  return newFolder;
}

export async function deleteFlashcardFolder(folderId: string): Promise<void> {
  const root = await loadFlashcardFolders();
  const remove = (f: FlashcardFolder): boolean => {
    const idx = f.children.findIndex((c) => c.id === folderId);
    if (idx >= 0) {
      f.children.splice(idx, 1);
      return true;
    }
    return f.children.some(remove);
  };
  remove(root);
  await saveFolders(root);
}

export function getBreadcrumbPath(root: FlashcardFolder, targetId: string): FlashcardFolder[] {
  if (root.id === targetId) return [];
  for (const c of root.children) {
    if (c.id === targetId) return [c];
    const childPath = getBreadcrumbPath(c, targetId);
    if (childPath.length > 0) return [c, ...childPath];
  }
  return [];
}
