/**
 * Génération de QCM par IA à partir du contenu (PDF, cours)
 * Utilise OpenAI si EXPO_PUBLIC_OPENAI_API_KEY est défini
 */

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const SYSTEM_PROMPT = `Tu es un assistant pédagogique. Tu génères des QCM (questions à choix multiples) pour la révision.

RÈGLES STRICTES:
- Chaque question a exactement 5 réponses possibles
- Une seule réponse est correcte (correctIndex de 0 à 4)
- Les 4 mauvaises réponses doivent être plausibles mais fausses
- L'explication doit être courte (1-2 phrases) et pédagogique
- Réponds UNIQUEMENT en JSON valide, sans markdown ni texte autour

Format de réponse (array JSON):
[
  {"question": "...", "options": ["A", "B", "C", "D", "E"], "correctIndex": 0, "explanation": "..."},
  ...
]

Génère entre 5 et 10 questions selon la longueur du contenu.`;

function buildUserPrompt(text: string, sourceName?: string): string {
  const truncated = text.length > 12000 ? text.slice(0, 12000) + '\n\n[... contenu tronqué ...]' : text;
  return `Voici le contenu d'un cours${sourceName ? ` "${sourceName}"` : ''}. Génère des QCM pour réviser ce contenu.

CONTENU:
---
${truncated}
---

Réponds uniquement avec le tableau JSON, rien d'autre.`;
}

function parseAIResponse(content: string): GeneratedQuestion[] {
  const trimmed = content.trim();
  let jsonStr = trimmed;
  if (jsonStr.startsWith('```')) {
    const match = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) jsonStr = match[1].trim();
  }
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (q: any) =>
          q &&
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          typeof q.correctIndex === 'number' &&
          q.correctIndex >= 0 &&
          q.correctIndex < q.options.length
      )
      .map((q: any) => ({
        question: String(q.question).trim(),
        options: q.options.slice(0, 5).map((o: any) => String(o).trim()).filter(Boolean),
        correctIndex: Math.min(q.correctIndex, (q.options?.length ?? 1) - 1),
        explanation: String(q.explanation ?? 'Bonne réponse !').trim(),
      }))
      .filter((q) => q.question && q.options.length >= 2);
  } catch {
    return [];
  }
}

/**
 * Génère des QCM à partir du texte d'un cours/PDF
 * Retourne [] si pas d'API key ou erreur
 */
export async function generateQuestionsFromTextAI(
  text: string,
  sourceName?: string
): Promise<GeneratedQuestion[]> {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
  if (!apiKey || !text || text.length < 100) {
    return [];
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(text, sourceName) },
        ],
        max_tokens: 2048,
        temperature: 0.5,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(err || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return [];

    return parseAIResponse(content);
  } catch (err) {
    console.warn('Question generation AI error:', err);
    return [];
  }
}
