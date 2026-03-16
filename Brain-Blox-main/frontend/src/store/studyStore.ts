import { create } from 'zustand';
import type { QuizQuestion } from '../education/QuizManager';

interface StudyState {
  activeDocId: string | null;
  questions: QuizQuestion[];
  index: number;
  setActiveStudy: (docId: string, questions: QuizQuestion[]) => void;
  clearStudy: () => void;
  getNextQuestion: () => QuizQuestion | null;
}

export const useStudyStore = create<StudyState>((set, get) => ({
  activeDocId: null,
  questions: [],
  index: 0,

  setActiveStudy: (docId, questions) => {
    set({ activeDocId: docId, questions, index: 0 });
  },

  clearStudy: () => set({ activeDocId: null, questions: [], index: 0 }),

  getNextQuestion: () => {
    const { questions, index } = get();
    if (!questions.length) return null;
    const safeIndex = index % questions.length;
    const q = questions[safeIndex];
    set({ index: safeIndex + 1 });
    return q;
  },
}));

