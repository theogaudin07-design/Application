/**
 * Thème global - Espacements, rayons, typographie premium
 * spacing partagé avec designTokens pour éviter duplication
 */

import type { ThemeColors } from './colors';
import { lightColors, darkColors } from './colors';
import { typography } from './typography';
import { spacing as designSpacing } from './designTokens';

export const spacing = designSpacing;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  full: 9999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
} as const;

export const fontFamily = typography.fontFamily;

export type Theme = {
  colors: ThemeColors;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  fontSize: typeof fontSize;
  fontFamily: typeof fontFamily;
};

export const lightTheme: Theme = {
  colors: { ...lightColors },
  spacing,
  borderRadius,
  fontSize,
  fontFamily,
};

export const darkTheme: Theme = {
  colors: { ...darkColors } as unknown as Theme['colors'],
  spacing,
  borderRadius,
  fontSize,
  fontFamily,
};
