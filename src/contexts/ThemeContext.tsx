/**
 * Contexte thème clair/sombre + accessibilité
 * Thème, contraste, tailles de police ajustables
 */
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from '../theme/theme';
import { THEME_PALETTES } from '../theme/themePalettes';
import type { Theme } from '../theme/theme';

const THEME_STORAGE_KEY = '@app_theme';
const FONT_SCALE_KEY = '@app_font_scale';
const HIGH_CONTRAST_KEY = '@app_high_contrast';
const SELECTED_THEME_KEY = '@app_selected_theme';

type ThemeMode = 'light' | 'dark';
export type FontScale = 0.9 | 1 | 1.15 | 1.3;

export const XP_THEMES: Record<string, { primary: string }> = {
  midnight: { primary: '#7C3AED' },
  ocean: { primary: '#0EA5E9' },
  forest: { primary: '#059669' },
  sunset: { primary: '#EA580C' },
  space: { primary: '#6366F1' },
};

interface ThemeContextType {
  mode: ThemeMode;
  theme: Theme;
  toggleTheme: () => void;
  fontScale: FontScale;
  setFontScale: (s: FontScale) => Promise<void>;
  highContrast: boolean;
  toggleHighContrast: () => Promise<void>;
  selectedThemeId: string | null;
  setSelectedThemeId: (id: string | null) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [fontScale, setFontScaleState] = useState<FontScale>(1);
  const [highContrast, setHighContrastState] = useState(false);
  const [selectedThemeId, setSelectedThemeIdState] = useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(FONT_SCALE_KEY),
      AsyncStorage.getItem(HIGH_CONTRAST_KEY),
      AsyncStorage.getItem(SELECTED_THEME_KEY),
    ]).then(([saved, scale, contrast, themeId]) => {
      if (saved === 'dark' || saved === 'light') setMode(saved);
      if (scale && ['0.9', '1', '1.15', '1.3'].includes(scale)) {
        setFontScaleState(parseFloat(scale) as FontScale);
      }
      if (contrast === 'true') setHighContrastState(true);
      const validTheme = themeId && (XP_THEMES[themeId] || THEME_PALETTES.some((p) => p.id === themeId));
      if (validTheme) setSelectedThemeIdState(themeId);
    });
  }, []);

  const toggleTheme = useCallback(async () => {
    const newMode: ThemeMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
  }, [mode]);

  const setFontScale = useCallback(async (s: FontScale) => {
    setFontScaleState(s);
    await AsyncStorage.setItem(FONT_SCALE_KEY, String(s));
  }, []);

  const toggleHighContrast = useCallback(async () => {
    const next = !highContrast;
    setHighContrastState(next);
    await AsyncStorage.setItem(HIGH_CONTRAST_KEY, String(next));
  }, [highContrast]);

  const setSelectedThemeId = useCallback(async (id: string | null) => {
    setSelectedThemeIdState(id);
    if (id) await AsyncStorage.setItem(SELECTED_THEME_KEY, id);
    else await AsyncStorage.removeItem(SELECTED_THEME_KEY);
  }, []);

  const baseTheme = mode === 'light' ? lightTheme : darkTheme;
  const theme = useMemo(() => {
    let colors = highContrast
      ? ({ ...baseTheme.colors, border: baseTheme.colors.text, textMuted: baseTheme.colors.text } as unknown as Theme['colors'])
      : { ...baseTheme.colors };
    const palette = selectedThemeId && THEME_PALETTES.find((p) => p.id === selectedThemeId);
    if (palette) {
      const paletteColors = mode === 'light' ? palette.light : palette.dark;
      colors = { ...colors, ...paletteColors } as Theme['colors'];
    } else if (selectedThemeId && XP_THEMES[selectedThemeId]) {
      colors = { ...colors, primary: XP_THEMES[selectedThemeId].primary } as Theme['colors'];
    }
    return {
      ...baseTheme,
      colors,
      fontSize: {
        xs: Math.round(baseTheme.fontSize.xs * fontScale),
        sm: Math.round(baseTheme.fontSize.sm * fontScale),
        md: Math.round(baseTheme.fontSize.md * fontScale),
        lg: Math.round(baseTheme.fontSize.lg * fontScale),
        xl: Math.round(baseTheme.fontSize.xl * fontScale),
        xxl: Math.round(baseTheme.fontSize.xxl * fontScale),
        xxxl: Math.round((baseTheme.fontSize.xxxl ?? 28) * fontScale),
      },
    } as Theme;
  }, [baseTheme, fontScale, highContrast, selectedThemeId]);

  return (
    <ThemeContext.Provider value={{ mode, theme, toggleTheme, fontScale, setFontScale, highContrast, toggleHighContrast, selectedThemeId, setSelectedThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
