import { create } from 'zustand';
import { Grid, Shape, Cell } from '../game/types';
import { createEmptyGrid, placeShape, checkLines, checkGameOver, canPlaceShape } from '../game/engine';
import { getRandomShapes } from '../game/shapes';
import { BIOLOGY_THEME, Question } from '../education/content';
import { submitScore } from '../lib/api';
import questionsData from '../education/questions.json';
import { useStudyStore } from './studyStore';
import * as Haptics from 'expo-haptics';
import { THEMES, ThemeType } from '../theme/colors';
import { useThemeStore } from './themeStore';

interface GameState {
  grid: Grid;
  gridColors: (string | null)[][]; // Store colors of placed blocks
  score: number;
  streak: number;
  multiplier: number;
  movesWithoutClear: number;
  
  shapes: Shape[];
  isGameOver: boolean;
  
  // Education State
  isQuizVisible: boolean;
  currentQuestion: Question | null;
  
  // Ads State
  lastAdTime: number;
  showAd: boolean;

  // Actions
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

    // The canPlaceShape check is strict. 
    // Snap tolerance logic is handled in DraggableShape BEFORE calling this.
    // So here x, y are final snapped coordinates.
    
    if (!canPlaceShape(grid, shape, x, y)) {
      return false;
    }

    // 1. Place shape (Logical)
    let newGrid = placeShape(grid, shape, x, y);
    
    // 1b. Place shape (Visual/Color)
    let newGridColors = gridColors.map(row => [...row]);
    shape.matrix.forEach((row, r) => {
        row.forEach((cell, c) => {
            if (cell === 1) {
                newGridColors[y + r][x + c] = shape.color;
            }
        });
    });

    // 2. Check lines
    // We need a modified checkLines that also clears colors
    const { newGrid: clearedGrid, linesCleared } = checkLines(newGrid);
    
    // Sync colors with logical grid
    // If a cell became 0 in clearedGrid but was 1 in newGrid, it was cleared.
    // Or we can just rebuild colors based on clearedGrid? No, we lose info.
    // We need to clear the same rows/cols in newGridColors.
    
    // Re-run the clearing logic on colors manually effectively:
    // Actually checkLines returns newGrid. We can diff newGrid vs clearedGrid?
    // Or better, let's just loop: if clearedGrid[y][x] == 0, set color to null.
    
    const finalGridColors = newGridColors.map((row, r) => 
        row.map((col, c) => (clearedGrid[r][c] === 0 ? null : col))
    );

    // 3. Streak & Score Logic
    let newStreak = streak;
    let newMovesWithoutClear = movesWithoutClear;
    let multiplier = 1 + Math.floor(newStreak / 3);

    const blockCount = shape.matrix.flat().reduce((acc, val) => acc + val, 0);
    let points = blockCount * 10;

    // Check if Board Empty (Perfect Clear)
    const isBoardEmpty = clearedGrid.every(row => row.every(cell => cell === 0));
    if (isBoardEmpty && linesCleared > 0) {
        points += 1000; // All clear bonus
        
        // Trigger Theme Switch (Feature C)
        const themeStore = useThemeStore.getState();
        if (themeStore.currentTheme === 'light') {
            // Pick random light theme
            // For now we just have 1 light theme defined in colors.ts, 
            // but structure supports adding more.
            // themeStore.setRandomLightTheme(); // TODO: Implement this in themeStore
        }
    }

    if (linesCleared > 0) {
      newStreak += linesCleared;
      newMovesWithoutClear = 0;
      
      const lineBonus = linesCleared * 100 * multiplier;
      points += lineBonus;
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Priorité : questions issues d'un cours analysé (IA) via studyStore.
      // Si aucune question d'étude n'est disponible, on NE montre PAS de question du tout.
      const studyStore = useStudyStore.getState();
      const studyQuestion = studyStore.getNextQuestion();

      if (studyQuestion) {
        const nextQuestion: Question = {
          id: studyQuestion.id,
          question: studyQuestion.question,
          options: studyQuestion.options,
          correctIndex: studyQuestion.correctIndex,
          explanation: studyQuestion.explanation,
        };

        set({
          isQuizVisible: true,
          currentQuestion: nextQuestion as any,
        });
      }

    } else {
        newMovesWithoutClear++;
        // Feature C: Streak rework - 3 moves without clear to break
        if (newMovesWithoutClear >= 3) {
            newStreak = 0;
            newMovesWithoutClear = 0; // Optional: reset counter? Or keep it? 
            // Usually we reset streak and maybe counter.
        }
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // 4. Remove placed shape
    const newShapes = shapes.filter((s) => s.id !== shape.id);
    let finalShapes = newShapes;
    if (newShapes.length === 0) {
      finalShapes = getRandomShapes(3);
    }

    // 5. Check Game Over
    const isGameOver = checkGameOver(clearedGrid, finalShapes);

    const newScore = score + points;
    let showAd = false;
    let newLastAdTime = lastAdTime;

    if (isGameOver) {
        submitScore(newScore).catch(console.error);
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

  refreshShapes: () => {
      set({ shapes: getRandomShapes(3) })
  },

  answerQuiz: (answerIndex: number) => {
      const { currentQuestion, score, multiplier } = get();
      if (!currentQuestion) return false;

      const isCorrect = answerIndex === currentQuestion.correctIndex;
      
      if (isCorrect) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          set({ score: score + (500 * multiplier) }); 
      } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }

      return isCorrect;
  },

  closeQuiz: () => {
      set({ isQuizVisible: false, currentQuestion: null });
  },
  
  closeAd: () => {
      set({ showAd: false });
  }
}));
