export type Cell = 0 | 1; 
export type Grid = Cell[][];

// Colors for "Study" Theme
export const STUDY_COLORS = {
  LIBRARY: {
    bg: ['#EBE5CE', '#D7D0BA'], // Warm Beige Gradient
    board: '#FDFBF7',
    text: '#5D5648',
    primary: '#8D7F66',
    secondary: '#B4A284',
  },
  SKY: {
    bg: ['#E0F7FA', '#B2EBF2'], // Pastel Blue Gradient
    board: '#FFFFFF',
    text: '#455A64',
    primary: '#4DD0E1',
    secondary: '#81D4FA',
  },
  JUNGLE: {
    bg: ['#E8F5E9', '#C8E6C9'], // Soft Green Gradient
    board: '#F1F8E9',
    text: '#33691E',
    primary: '#81C784',
    secondary: '#A5D6A7',
  }
};

export interface Shape {
  id: string;
  matrix: Cell[][];
  color: string;
  // No glow in Study mode, flat colors
}

export const GRID_SIZE = 8;
