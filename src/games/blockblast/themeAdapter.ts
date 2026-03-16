import { useTheme } from '../../contexts/ThemeContext';

export interface BlockBlastThemeColors {
  background: string[];
  surface: string;
  text: string;
  textSecondary: string;
  primary: string;
  secondary: string;
  tertiary: string;
  gridColor: string;
  danger: string;
}

export function useBlockBlastTheme(): BlockBlastThemeColors {
  const { theme } = useTheme();
  const c = theme.colors;

  return {
    background: [c.background, c.surface || c.background, c.background],
    surface: c.surface,
    text: c.text,
    textSecondary: c.textSecondary,
    primary: c.primary,
    secondary: c.secondary,
    tertiary: c.secondary,
    gridColor: c.border || 'rgba(128,128,128,0.3)',
    danger: c.error,
  };
}
