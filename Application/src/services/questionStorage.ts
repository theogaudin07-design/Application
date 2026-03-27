/**
 * Stockage des questions personnalisées pour Brain Blast Révision
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUESTIONS_KEY = '@custom_questions';

export interface CustomQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  createdAt: string;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

async function loadAll(): Promise<CustomQuestion[]> {
  try {
    const raw = await AsyncStorage.getItem(QUESTIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {}
  return [];
}

async function saveAll(questions: CustomQuestion[]): Promise<void> {
  await AsyncStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
}

export async function loadCustomQuestions(): Promise<CustomQuestion[]> {
  return loadAll();
}

export async function createQuestion(
  question: string,
  options: string[],
  correctIndex: number,
  explanation: string
): Promise<CustomQuestion> {
  const q: CustomQuestion = {
    id: generateId(),
    question: question.trim(),
    options: options.filter((o) => o.trim()).map((o) => o.trim()),
    correctIndex: Math.max(0, Math.min(correctIndex, options.length - 1)),
    explanation: explanation.trim() || 'Bonne réponse !',
    createdAt: new Date().toISOString(),
  };
  const all = await loadAll();
  all.unshift(q);
  await saveAll(all);
  return q;
}

/** Crée plusieurs questions en une fois (ex: générées par IA) */
export async function createQuestionsBatch(
  items: { question: string; options: string[]; correctIndex: number; explanation: string }[]
): Promise<CustomQuestion[]> {
  const created: CustomQuestion[] = [];
  const all = await loadAll();
  for (const item of items) {
    const opts = item.options.filter((o) => o.trim()).map((o) => o.trim());
    if (!item.question.trim() || opts.length < 2) continue;
    const q: CustomQuestion = {
      id: generateId(),
      question: item.question.trim(),
      options: opts,
      correctIndex: Math.max(0, Math.min(item.correctIndex, opts.length - 1)),
      explanation: item.explanation.trim() || 'Bonne réponse !',
      createdAt: new Date().toISOString(),
    };
    created.push(q);
    all.unshift(q);
  }
  if (created.length > 0) await saveAll(all);
  return created;
}

export async function updateQuestion(
  id: string,
  updates: Partial<Pick<CustomQuestion, 'question' | 'options' | 'correctIndex' | 'explanation'>>
): Promise<void> {
  const all = await loadAll();
  const idx = all.findIndex((q) => q.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...updates };
    await saveAll(all);
  }
}

export async function deleteQuestion(id: string): Promise<void> {
  const all = await loadAll().then((q) => q.filter((x) => x.id !== id));
  await saveAll(all);
}
