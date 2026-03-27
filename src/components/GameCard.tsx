/**
 * Carte style jeu cartoon 3D - ombres marquées, bordures épaisses
 */
import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Platform } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface GameCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'question' | 'option' | 'score';
}

export function GameCard({ children, style, variant = 'default' }: GameCardProps) {
  const { theme } = useTheme();
  const isDark = theme.colors.background?.startsWith('#0') ?? false;

  const shadowStyle = Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 4, height: 6 },
      shadowOpacity: isDark ? 0.5 : 0.25,
      shadowRadius: 12,
    },
    android: {
      elevation: 12,
    },
  });

  const borderHighlight = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)';

  const variantStyle = variant === 'question' ? styles.question
    : variant === 'option' ? styles.option
    : variant === 'score' ? styles.score
    : {};

  return (
    <View
      style={[
        styles.card,
        variantStyle,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderTopColor: borderHighlight,
        },
        shadowStyle,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 3,
    borderTopWidth: 2,
  },
  default: {},
  question: {
    borderRadius: 24,
    padding: 28,
    borderWidth: 4,
  },
  option: {
    borderRadius: 16,
    padding: 16,
  },
  score: {
    borderRadius: 16,
    padding: 12,
  },
});
