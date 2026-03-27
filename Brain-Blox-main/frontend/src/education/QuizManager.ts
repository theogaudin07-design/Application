import questionsData from '../education/questions.json';

// Modèle de question utilisé partout
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export class QuizManager {
  // Mock pratique si le backend ou l'IA ne répondent pas
  static generateMockQuestions(topic: string, count: number = 5): QuizQuestion[] {
    const source = (questionsData as any)[topic] || (questionsData as any).general_knowledge;
    return source.slice(0, count).map((q: any) => ({ ...q, id: q.id + Math.random() }));
  }

  // Version 100 % locale : génère des questions simples à partir du texte, sans appeler l'IA externe
  static async getQuestionsForPDF(pdfContent: string): Promise<QuizQuestion[]> {
    return QuizManager.generateFallbackFromText(pdfContent);
  }

  // Fallback local : transforme le texte du cours en quelques questions Vrai/Faux
  private static generateFallbackFromText(text: string): QuizQuestion[] {
    if (!text || !text.trim()) {
      return QuizManager.generateMockQuestions('general_knowledge', 5);
    }

    const cleaned = text
      .replace(/\s+/g, ' ')
      .replace(/\n+/g, ' ')
      .trim();

    const sentences = cleaned
      .split(/[.!?]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const picked = sentences.slice(0, 5);
    if (!picked.length) {
      return QuizManager.generateMockQuestions('general_knowledge', 5);
    }

    return picked.map((sentence, idx) => {
      const base = sentence.length > 140 ? sentence.slice(0, 137) + '...' : sentence;
      return {
        id: `local_${idx}_${Math.random().toString(36).slice(2, 7)}`,
        question: `Cette phrase est extraite de ton cours. Est‑ce que tu la maîtrises bien ?\n"${base}"`,
        options: ['Oui, je maîtrise', 'Non, à revoir'],
        correctIndex: 0,
        explanation:
          "Si tu as répondu 'Non', pense à relire cette partie de ton cours. Cette question vient directement du texte que tu as collé.",
      } as QuizQuestion;
    });
  }
}
