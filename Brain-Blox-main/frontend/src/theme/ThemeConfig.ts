export interface ThemeColors {
  id: string;
  name: string;
  background: string[]; // Gradient colors
  gridColor: string;
  blockColors: string[];
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  secondary: string;
  tertiary: string;
  isPremium?: boolean;
}

export const THEME_CONFIG: Record<string, ThemeColors> = {
  dark: {
    id: 'dark',
    name: 'Studio Blue',
    background: ['#0A1425', '#1A1F4A', '#103A4A'], // Deep Blue
    gridColor: 'rgba(255, 255, 255, 0.1)',
    blockColors: ['#8B5CF6', '#FBBF24', '#06B6D4', '#F87171', '#10B981'],
    surface: 'rgba(0, 0, 0, 0.4)',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    primary: '#8B5CF6',
    secondary: '#EC4899',
    tertiary: '#06B6D4',
  },
  light: {
    id: 'light',
    name: 'Matcha Calm',
    background: ['#F0FDF4', '#DCFCE7'], // Sage Green Gradient
    gridColor: '#BBF7D0',
    blockColors: ['#10B981', '#F59E0B', '#3B82F6', '#EF4444', '#8B5CF6'],
    surface: 'rgba(255, 255, 255, 0.9)',
    text: '#14532D', // Dark Forest Green
    textSecondary: '#166534',
    primary: '#15803D',
    secondary: '#16A34A',
    tertiary: '#86EFAC',
  },
  // Placeholders for future shop
  volcano: {
    id: 'volcano',
    name: 'Volcano',
    background: ['#450a0a', '#7f1d1d'],
    gridColor: '#991b1b',
    blockColors: ['#f87171', '#fbbf24', '#fca5a5'],
    surface: 'rgba(0,0,0,0.6)',
    text: '#fff',
    textSecondary: '#fca5a5',
    primary: '#ef4444',
    secondary: '#f59e0b',
    tertiary: '#b91c1c',
    isPremium: true
  }
};

export const AVAILABLE_THEMES = Object.values(THEME_CONFIG);

// Backwards‑compat helper for older code that expects
// a `ThemeConfig` type and a `getCurrentTheme` function.
// This keeps `themeStore` et autres fichiers compatibles.
export type ThemeConfig = ThemeColors;

export const getCurrentTheme = (mode: 'dark' | 'light'): ThemeConfig => {
  const key = mode === 'light' ? 'light' : 'dark';
  return THEME_CONFIG[key];
};
