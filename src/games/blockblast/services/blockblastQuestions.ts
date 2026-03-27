/**
 * Service de questions pour Brain Blast Révision
 * - Questions statiques (culture générale, pharma, bio)
 * - Questions générées depuis les documents/cours (Créer) – PDF et blocs (mobile uniquement)
 * - Prêt pour intégration IA (génération depuis contenu)
 */
import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import { loadDocumentsRoot } from '../../../services/documentStorage';
import { loadCustomQuestions } from '../../../services/questionStorage';
import type { DocumentFolder, DocumentItem } from '../../../services/documentStorage';

let _pdfExtract: { isAvailable?: () => boolean; extractText?: (uri: string) => Promise<string> } | null | undefined = undefined;

function getPdfExtractor() {
  if (_pdfExtract === undefined) {
    try {
      const mod = require('expo-pdf-text-extract');
      _pdfExtract = mod?.isAvailable?.() ? mod : null;
    } catch {
      _pdfExtract = null;
    }
  }
  return _pdfExtract;
}

export interface BlockBlastQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source?: 'static' | 'document' | 'ai';
  documentId?: string;
}

const STATIC_QUESTIONS: BlockBlastQuestion[] = [
  { id: 'gen_1', question: "Quelle est la capitale de l'Australie ?", options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], correctIndex: 2, explanation: "Canberra a été choisie comme compromis entre Sydney et Melbourne.", source: 'static' },
  { id: 'gen_2', question: "Qui a peint la Joconde ?", options: ['Michel-Ange', 'Léonard de Vinci', 'Raphaël', 'Donatello'], correctIndex: 1, explanation: "Léonard de Vinci a peint la Joconde au début du XVIe siècle.", source: 'static' },
  { id: 'gen_3', question: "Quel est l'élément chimique 'O' ?", options: ['Or', 'Osmium', 'Oxygène', 'Olive'], correctIndex: 2, explanation: "O est le symbole de l'Oxygène.", source: 'static' },
  { id: 'gen_4', question: "Combien de continents y a-t-il sur Terre ?", options: ['5', '6', '7', '8'], correctIndex: 2, explanation: "On compte généralement 7 continents.", source: 'static' },
  { id: 'gen_5', question: "Quelle est la planète la plus proche du soleil ?", options: ['Vénus', 'Mars', 'Mercure', 'Terre'], correctIndex: 2, explanation: "Mercure est la planète la plus proche du Soleil.", source: 'static' },
  { id: 'pharm_1', question: "Quel est le principe actif du Doliprane ?", options: ['Ibuprofène', 'Paracétamol', 'Aspirine', 'Codéine'], correctIndex: 1, explanation: "Le paracétamol est l'antalgique de référence.", source: 'static' },
  { id: 'pharm_2', question: "Quelle classe de médicament traite l'hypertension ?", options: ['Antibiotiques', 'Bêta-bloquants', 'Antimycosiques', 'Antiviraux'], correctIndex: 1, explanation: "Les bêta-bloquants réduisent la pression artérielle.", source: 'static' },
  { id: 'pharm_3', question: "Que signifie 'IV' en administration ?", options: ['Intra-Verveine', 'Intra-Veineuse', 'Inter-Variable', 'Intra-Ventriculaire'], correctIndex: 1, explanation: "IV signifie Intra-Veineuse.", source: 'static' },
  { id: 'pharm_4', question: "Quel organe métabolise principalement les médicaments ?", options: ['Le rein', 'Le foie', 'Le cœur', "L'estomac"], correctIndex: 1, explanation: "Le foie est le principal site de métabolisme.", source: 'static' },
  { id: 'pharm_5', question: "L'insuline est utilisée pour traiter :", options: ["L'hypertension", 'Le diabète', "L'asthme", 'La goutte'], correctIndex: 1, explanation: "L'insuline régule la glycémie.", source: 'static' },
  { id: 'bio_1', question: "Quelle est l'unité de base de la vie ?", options: ['Atome', 'Cellule', 'Molécule', 'Organe'], correctIndex: 1, explanation: "La cellule est l'unité fondamentale des êtres vivants.", source: 'static' },
  { id: 'bio_2', question: "Quel organe pompe le sang ?", options: ['Foie', 'Poumons', 'Cœur', 'Estomac'], correctIndex: 2, explanation: "Le cœur est un muscle qui pompe le sang.", source: 'static' },
  { id: 'bio_3', question: "Combien de paires de chromosomes a un humain ?", options: ['12', '23', '46', '2'], correctIndex: 1, explanation: "Les humains ont 23 paires de chromosomes.", source: 'static' },
  { id: 'bio_4', question: "Quel gaz les plantes absorbent-elles ?", options: ['Oxygène', 'Dioxyde de carbone', 'Azote', 'Hélium'], correctIndex: 1, explanation: "Les plantes absorbent le CO2 pour la photosynthèse.", source: 'static' },
  { id: 'bio_5', question: "Quelle molécule porte l'information génétique ?", options: ['ARN', 'Protéine', 'ADN', 'Lipide'], correctIndex: 2, explanation: "L'ADN contient le code génétique.", source: 'static' },
];

/** Extrait le texte des blocs et éléments du document */
function extractTextFromBlocks(doc: DocumentItem): string {
  const parts: string[] = [];
  for (const block of doc.content?.blocks ?? []) {
    if (block.text?.trim()) parts.push(block.text.trim());
    if (block.items?.length) parts.push(block.items.filter(Boolean).join(' '));
  }
  for (const el of doc.content?.elements ?? []) {
    if (el.text?.trim()) parts.push(el.text.trim());
  }
  return parts.join('\n').trim();
}

/** Extrait le texte d'un PDF (mobile uniquement ; FileSystem non dispo sur web) */
async function extractTextFromPdf(uri: string): Promise<string> {
  if (Platform.OS === 'web') return '';
  const pdf = getPdfExtractor();
  if (!pdf?.extractText) return '';
  const { cacheDirectory, copyAsync, deleteAsync } = FileSystem;
  let readUri = uri;
  if (Platform.OS === 'android' && uri.startsWith('content://')) {
    const tempPath = `${cacheDirectory}temp-pdf-extract-${Date.now()}.pdf`;
    await copyAsync({ from: uri, to: tempPath });
    readUri = tempPath;
  }
  try {
    const text = await pdf.extractText(readUri);
    return (text ?? '').trim();
  } catch {
    return '';
  } finally {
    if (readUri !== uri) {
      try {
        await deleteAsync(readUri, { idempotent: true });
      } catch {}
    }
  }
}

/** Extrait tout le texte d'un document : PDF + blocs (priorité aux cours) - exporté pour l'IA */
export async function extractTextFromDocumentForAI(doc: DocumentItem): Promise<string> {
  const parts: string[] = [];
  if (doc.content?.pdfUri) {
    const pdfText = await extractTextFromPdf(doc.content.pdfUri);
    if (pdfText) parts.push(pdfText);
  }
  const blocksText = extractTextFromBlocks(doc);
  if (blocksText) parts.push(blocksText);
  return parts.join('\n\n').trim();
}

/** Alias interne */
async function extractTextFromDocument(doc: DocumentItem): Promise<string> {
  return extractTextFromDocumentForAI(doc);
}

/**
 * Génère des questions Vrai/Faux à partir du texte d'un document
 * (Préparation pour IA : remplacer par appel API)
 */
function generateQuestionsFromText(text: string, docId: string, docName: string): BlockBlastQuestion[] {
  if (!text || text.length < 50) return [];
  const sentences = text
    .replace(/\s+/g, ' ')
    .split(/[.!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 200);
  const maxQuestions = text.length > 2000 ? 10 : 5;
  const picked = sentences.slice(0, maxQuestions);
  return picked.map((sentence, idx) => ({
    id: `doc_${docId}_${idx}_${Date.now()}`,
    question: `D'après ton cours "${docName}", cette affirmation est-elle correcte ?\n"${sentence}"`,
    options: ['Oui, c\'est correct', 'Non, c\'est incorrect'],
    correctIndex: 0,
    explanation: 'Vérifie dans ton cours pour confirmer.',
    source: 'document' as const,
    documentId: docId,
  }));
}

/**
 * Charge les questions personnalisées (créées dans Créer > Questions)
 */
async function loadCustomQuestionsForGame(): Promise<BlockBlastQuestion[]> {
  try {
    const custom = await loadCustomQuestions();
    return custom.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      source: 'document' as const,
    }));
  } catch {
    return [];
  }
}

/**
 * Charge les questions depuis les documents de l'utilisateur (PDF + blocs)
 * Sur web : uniquement questions personnalisées + statiques (pas de FileSystem)
 */
export async function loadQuestionsFromDocuments(): Promise<BlockBlastQuestion[]> {
  try {
    if (Platform.OS === 'web') {
      return loadCustomQuestionsForGame();
    }
    const [customQuestions, root] = await Promise.all([loadCustomQuestionsForGame(), loadDocumentsRoot()]);
    const questions: BlockBlastQuestion[] = [...customQuestions];
    const collect = async (f: DocumentFolder) => {
      for (const doc of f.documents) {
        const text = await extractTextFromDocument(doc);
        if (text) {
          const generated = generateQuestionsFromText(text, doc.id, doc.name);
          questions.push(...generated);
        }
      }
      for (const child of f.children) {
        await collect(child);
      }
    };
    await collect(root);
    return questions;
  } catch {
    return [];
  }
}

/**
 * Récupère la prochaine question (statiques + documents)
 */
let staticIndex = 0;
let documentQuestions: BlockBlastQuestion[] = [];
let documentIndex = 0;
let lastLoad = 0;
const CACHE_MS = 60000; // 1 min

export async function getNextBlockBlastQuestion(): Promise<BlockBlastQuestion | null> {
  const now = Date.now();
  if (now - lastLoad > CACHE_MS || documentQuestions.length === 0) {
    documentQuestions = await loadQuestionsFromDocuments();
    lastLoad = now;
  }

  const allQuestions = [...documentQuestions, ...STATIC_QUESTIONS];
  if (allQuestions.length === 0) return null;

  const idx = (staticIndex + documentIndex) % allQuestions.length;
  const q = allQuestions[idx];
  if (documentQuestions.length > 0 && idx < documentQuestions.length) {
    documentIndex++;
  } else {
    staticIndex++;
  }

  return { ...q, id: `${q.id}-${Date.now()}` };
}

export function getStaticQuestions(): BlockBlastQuestion[] {
  return [...STATIC_QUESTIONS];
}

/**
 * [Préparation IA] Génère des questions QCM depuis le contenu d'un document
 * À connecter à generateFlashcardsWithAI ou une API dédiée
 */
export async function generateQuestionsFromDocumentAI(
  _docId: string,
  _text: string
): Promise<BlockBlastQuestion[]> {
  // TODO: Appeler flashcardAI ou API pour générer des QCM
  // Ex: const cards = await generateFlashcardsWithAI(text);
  // return cards.map(c => ({ question: c.front, options: [c.back, ...], ... }));
  return [];
}
