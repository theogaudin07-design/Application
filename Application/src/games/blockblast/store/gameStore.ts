import { create } from 'zustand';
import { Grid, Shape } from '../game/types';
import { createEmptyGrid, placeShape, checkLines, checkGameOver, canPlaceShape } from '../game/engine';
import { getRandomShapes } from '../game/shapes';
import { submitScore } from '../lib/api';
import { getNextQuestion, resetQuestionIndex } from '../education/questions';
import { addCorrectAnswers, addStudyMinutes, addSandwich } from '../../../services/creatureStats';
import * as Haptics from 'expo-haptics';

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface GameState {
  grid: Grid;
  gridColors: (string | null)[][];
  score: number;
  streak: number;
  multiplier: number;
  movesWithoutClear: number;
  shapes: Shape[];
  isGameOver: boolean;
  isQuizVisible: boolean;
  currentQuestion: Question | null;
  lastAdTime: number;
  showAd: boolean;
  startGame: () => void;
  tryPlaceShape: (shape: Shape, x: number, y: number) => boolean;
  refreshShapes: () => void;
  answerQuiz: (answerIndex: number) => boolean;
  closeQuiz: () => void;
  closeAd: () => void;
}

const createEmptyColorGrid = () => Array(8).fill(null).map(() => Array(8).fill(null));

export const useGameStore = create<GameState>((set, get) => ({
  grid: createEmptyGrid(),
  gridColors: createEmptyColorGrid(),
  score: 0,
  streak: 0,
  multiplier: 1,
  movesWithoutClear: 0,
  shapes: [],
  isGameOver: false,
  isQuizVisible: false,
  currentQuestion: null,
  lastAdTime: Date.now(),
  showAd: false,

  startGame: () => {
    resetQuestionIndex();
    set({
      grid: createEmptyGrid(),
      gridColors: createEmptyColorGrid(),
      score: 0,
      streak: 0,
      multiplier: 1,
      movesWithoutClear: 0,
      shapes: getRandomShapes(3),
      isGameOver: false,
      isQuizVisible: false,
      showAd: false,
    });
  },

  tryPlaceShape: (shape: Shape, x: number, y: number) => {
    const { grid, gridColors, score, shapes, streak, movesWithoutClear, lastAdTime } = get();

    if (!canPlaceShape(grid, shape, x, y)) return false;

    let newGrid = placeShape(grid, shape, x, y);
    let newGridColors = gridColors.map(row => [...row]);
    shape.matrix.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell === 1) newGridColors[y + r][x + c] = shape.color;
      });
    });

    const { newGrid: clearedGrid, linesCleared } = checkLines(newGrid);
    const finalGridColors = newGridColors.map((row, r) =>
      row.map((col, c) => (clearedGrid[r][c] === 0 ? null : col))
    );

    let newStreak = streak;
    let newMovesWithoutClear = movesWithoutClear;
    const multiplier = 1 + Math.floor(newStreak / 3);

    const blockCount = shape.matrix.flat().reduce<number>((acc, val) => acc + val, 0);
    let points = blockCount * 10;

    if (linesCleared > 0) {
      newStreak += linesCleared;
      newMovesWithoutClear = 0;
      points += linesCleared * 100 * multiplier;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const nextQuestion = getNextQuestion();
      if (nextQuestion) {
        set({ isQuizVisible: true, currentQuestion: nextQuestion });
      }
    } else {
      newMovesWithoutClear++;
      if (newMovesWithoutClear >= 3) {
        newStreak = 0;
        newMovesWithoutClear = 0;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    const newShapes = shapes.filter((s) => s.id !== shape.id);
    const finalShapes = newShapes.length === 0 ? getRandomShapes(3) : newShapes;
    const isGameOver = checkGameOver(clearedGrid, finalShapes);

    const newScore = score + points;
    let showAd = false;
    let newLastAdTime = lastAdTime;

    if (isGameOver) {
      submitScore(newScore).catch(() => {});
      addStudyMinutes(1).catch(() => {});
      addSandwich(1).catch(() => {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const now = Date.now();
      if (now - lastAdTime > 120000) {
        showAd = true;
        newLastAdTime = now;
      }
    }

    set({
      grid: clearedGrid,
      gridColors: finalGridColors,
      score: newScore,
      streak: newStreak,
      multiplier,
      movesWithoutClear: newMovesWithoutClear,
      shapes: finalShapes,
      isGameOver,
      showAd,
      lastAdTime: newLastAdTime,
    });

    return true;
  },

  refreshShapes: () => set({ shapes: getRandomShapes(3) }),

  answerQuiz: (answerIndex: number) => {
    const { currentQuestion, score, multiplier } = get();
    if (!currentQuestion) return false;
    const isCorrect = answerIndex === currentQuestion.correctIndex;
    if (isCorrect) {
      addCorrectAnswers(1).catch(() => {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      set({ score: score + 500 * multiplier });
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    return isCorrect;
  },

  closeQuiz: () => set({ isQuizVisible: false, currentQuestion: null }),
  closeAd: () => set({ showAd: false }),
}));
