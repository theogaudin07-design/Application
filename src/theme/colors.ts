/**
 * Design System Premium - Palette raffinée
 * Support clair/sombre avec tons profonds et contrastes soignés
 * Ambiance sécurisée, professionnelle, attractive
 */

export const lightColors = {
  // Couleurs principales (indigo chaleureux, rassurant)
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  secondary: '#10B981',
  accent: '#F59E0B',

  // Arrière-plans (tons doux, chaleureux, apaisants)
  background: '#FAFAFE',
  surface: '#FFFFFF',
  card: '#FFFFFF',

  // Texte (contraste optimisé, lisibilité maximale)
  text: '#1A1A2E',
  textSecondary: '#4A4A6A',

  // États
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  // Bordures (subtiles, élégantes)
  border: '#E8E8ED',
  borderFocus: '#6366F1',

  // Composants
  surfaceMuted: '#F0F0F5',
  textMuted: '#8E8E9E',
  buttonText: '#FFFFFF',

  // Jeux (ambiance ludique mais professionnelle)
  gameBg: '#FAFAFE',
  gameAccent: '#EC4899',
} as const;

export const darkColors = {
  primary: '#818CF8',
  primaryDark: '#6366F1',
  secondary: '#34D399',
  accent: '#FBBF24',

  background: '#0D0C14',
  surface: '#16141C',
  card: '#1C1924',

  text: '#F8F8FC',
  textSecondary: '#B0B0C0',

  success: '#4ADE80',
  error: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',

  border: '#2A2A35',
  borderFocus: '#818CF8',

  surfaceMuted: '#22222E',
  textMuted: '#808090',
  buttonText: '#FFFFFF',

  gameBg: '#12101A',
  gameAccent: '#F472B6',
} as const;

export type ThemeColors = typeof lightColors;
