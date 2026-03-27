/**
 * Carte premium - design tokens, ombres douces, grille 4/8px
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, Platform, type StyleProp } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, radius, shadows } from '../theme/designTokens';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
}

export function Card({ children, style, elevated = true }: CardProps) {
  const { theme } = useTheme();
  const bg = String(theme.colors.background ?? '');
  const isDark = bg === '#0C0A1D' || bg === '#0F172A' || bg.startsWith('#1');

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
        },
        elevated && (isDark ? styles.shadowDark : styles.shadowLight),
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    overflow: 'hidden',
    borderRadius: radius.lg,
  },
  shadowLight: Platform.select({
    ios: {
      ...shadows.md,
      shadowColor: '#6366F1',
      shadowOpacity: 0.12,
    },
    android: { elevation: shadows.md.elevation },
    default: { elevation: shadows.md.elevation },
  }),
  shadowDark: Platform.select({
    ios: { ...shadows.lg },
    android: { elevation: shadows.lg.elevation },
    default: { elevation: shadows.lg.elevation },
  }),
});
