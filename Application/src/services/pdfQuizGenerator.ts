/**
 * Génération de quiz via IA à partir d'un document PDF
 * Fallback local si aucune clé API n'est disponible
 */
import { sendMedicalChatMessage } from './medicalChatAI';

export interface GeneratedQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

function safeJsonParse(input: string): any | null {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function sanitizeQuestions(items: any[]): GeneratedQuizQuestion[] {
  return items
    .map((q) => {
      const options = Array.isArray(q?.options) ? q.options.filter((x: unknown) => typeof x === 'string') : [];
      const correctIndex = typeof q?.correctIndex === 'number' ? q.correctIndex : -1;
      if (typeof q?.question !== 'string' || options.length < 2 || correctIndex < 0 || correctIndex >= options.length) {
        return null;
      }
      return {
        question: q.question.trim(),
        options: options.slice(0, 5),
        correctIndex,
        explanation: typeof q?.explanation === 'string' ? q.explanation.trim() : undefined,
      } as GeneratedQuizQuestion;
    })
    .filter(Boolean) as GeneratedQuizQuestion[];
}

function buildFallback(content: string, count: number): GeneratedQuizQuestion[] {
  const words = content
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 4)
    .slice(0, 200);
  const unique = Array.from(new Set(words));
  if (unique.length < 8) {
    return [
      {
        question: 'Quel est le meilleur réflexe pour réviser un cours PDF ?',
        options: ['Faire des QCM actifs', 'Relire passivement seulement', 'Ignorer les notions clés', 'Apprendre sans pause'],
        correctIndex: 0,
        explanation: 'Les questions actives améliorent la mémorisation.',
      },
    ];
  }
  const out: GeneratedQuizQuestion[] = [];
  for (let i = 0; i < Math.min(count, 12); i++) {
    const a = unique[(i * 3) % unique.length];
    const b = unique[(i * 3 + 1) % unique.length];
    const c = unique[(i * 3 + 2) % unique.length];
    const d = unique[(i * 3 + 3) % unique.length];
    out.push({
      question: `Dans ce document, quel terme est le plus central autour de "${a}" ?`,
      options: [a, b, c, d],
      correctIndex: 0,
      explanation: `Le terme "${a}" est utilisé comme ancre de rappel.`,
    });
  }
  return out;
}

export async function generateQuizFromPdfContext(params: {
  documentName: string;
  extractedContext: string;
  questionCount?: number;
}): Promise<GeneratedQuizQuestion[]> {
  const count = Math.min(Math.max(params.questionCount ?? 10, 5), 20);
  const context = params.extractedContext.trim().slice(0, 7000);
  if (!context) return buildFallback(params.documentName, count);

  const prompt = [
    `Génère exactement ${count} QCM en français pour étudiant médecine.`,
    `Source: document "${params.documentName}".`,
    'Réponds uniquement en JSON valide sous forme de tableau.',
    'Format de chaque item:',
    '{ "question": string, "options": [string,string,string,string], "correctIndex": number, "explanation": string }',
    'Contraintes:',
    '- correctIndex entre 0 et 3',
    '- 4 options plausibles, une seule correcte',
    '- pas de markdown, pas de texte hors JSON',
    '',
    'Contenu source:',
    context,
  ].join('\n');

  const response = await sendMedicalChatMessage([{ role: 'user', content: prompt }]);
  const parsed = safeJsonParse(response);
  if (Array.isArray(parsed)) {
    const clean = sanitizeQuestions(parsed);
    if (clean.length >= 3) return clean.slice(0, count);
  }

  const jsonMatch = response.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    const parsed2 = safeJsonParse(jsonMatch[0]);
    if (Array.isArray(parsed2)) {
      const clean2 = sanitizeQuestions(parsed2);
      if (clean2.length >= 3) return clean2.slice(0, count);
    }
  }

  return buildFallback(context, count);
}
