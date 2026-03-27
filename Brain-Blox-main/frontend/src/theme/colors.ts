// Cartoon Premium Palette (Updated per prompt)
export const THEMES = {
  dark: {
    id: 'dark',
    background: ['#0A1425', '#1A1F4A', '#2B3A4A'], // Deep Blue -> Purple -> Cyan Gradient
    surface: 'rgba(0, 0, 0, 0.4)', // Glassmorphism
    text: '#FFFFFF',
    textSecondary: '#94A3B8', // Slate 400
    primary: '#8B5CF6', // Violet
    secondary: '#EC4899', // Pink
    tertiary: '#06B6D4', // Cyan
    board: 'rgba(255, 255, 255, 0.05)',
    cellBorder: 'rgba(255, 255, 255, 0.1)',
    cellEmpty: 'transparent',
    shadow: '#000000',
  },
  light: {
    id: 'light',
    background: ['#F0F9FF', '#E0F2FE', '#BAE6FD'], // Sky Gradient
    surface: 'rgba(255, 255, 255, 0.8)',
    text: '#1E293B',
    textSecondary: '#64748B',
    primary: '#3B82F6',
    secondary: '#F43F5E',
    tertiary: '#10B981',
    board: 'rgba(0, 0, 0, 0.05)',
    cellBorder: 'rgba(0, 0, 0, 0.1)',
    cellEmpty: 'transparent',
    shadow: '#94A3B8',
  }
};

// Block Colors (Toy Style)
export const BLOCK_COLORS = {
  PURPLE: '#8B5CF6',
  YELLOW: '#FBBF24',
  CYAN: '#06B6D4',
  CORAL: '#F87171',
  GREEN: '#10B981',
  BLUE: '#3B82F6',
  ORANGE: '#F97316',
};

export type ThemeType = typeof THEMES.dark;
