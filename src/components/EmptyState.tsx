/**
 * État vide - illustrations et textes pour listes vides
 * Style homogène, accessibilité
 */
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { spacing, radius } from '../theme/designTokens';
import { typography } from '../theme/typography';

interface EmptyStateProps {
  icon: string;
  title: string;
  hint?: string;
  style?: ViewStyle;
  /** Accessibilité */
  accessibilityLabel?: string;
}

export function EmptyState({ icon, title, hint, style, accessibilityLabel }: EmptyStateProps) {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.surface }, style]}
      accessibilityLabel={accessibilityLabel ?? title}
      accessible
    >
      <Text style={styles.icon} accessibilityElementsHidden>
        {icon}
      </Text>
      <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      {hint && (
        <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>{hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xxl,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  icon: { fontSize: 48, marginBottom: spacing.md },
  title: {
    fontSize: 18,
    fontFamily: typography.fontFamily.semiBold,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    fontFamily: typography.fontFamily.regular,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
