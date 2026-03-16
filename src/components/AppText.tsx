/**
 * AppText - Texte avec typographie premium (DM Sans)
 * Utilise la police du thème par défaut
 */
import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export function AppText({
  style,
  children,
  ...props
}: TextProps) {
  const { theme } = useTheme();
  const fontFamily = (theme as { fontFamily?: { regular: string } }).fontFamily?.regular ?? undefined;

  return (
    <RNText
      style={[fontFamily && { fontFamily }, style]}
      {...props}
    >
      {children}
    </RNText>
  );
}

/** Variantes prédéfinies */
export const textStyles = {
  h1: (theme: { fontFamily?: { bold: string }; colors?: { text: string } }) => ({
    fontFamily: theme.fontFamily?.bold,
    fontSize: 28,
    letterSpacing: -0.5,
    color: theme.colors?.text,
  }),
  h2: (theme: { fontFamily?: { bold: string }; colors?: { text: string } }) => ({
    fontFamily: theme.fontFamily?.bold,
    fontSize: 24,
    letterSpacing: -0.3,
    color: theme.colors?.text,
  }),
  h3: (theme: { fontFamily?: { semiBold: string }; colors?: { text: string } }) => ({
    fontFamily: theme.fontFamily?.semiBold,
    fontSize: 20,
    color: theme.colors?.text,
  }),
  body: (theme: { fontFamily?: { regular: string }; colors?: { text: string } }) => ({
    fontFamily: theme.fontFamily?.regular,
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors?.text,
  }),
  caption: (theme: { fontFamily?: { regular: string }; colors?: { textSecondary: string } }) => ({
    fontFamily: theme.fontFamily?.regular,
    fontSize: 12,
    lineHeight: 16,
    color: theme.colors?.textSecondary,
  }),
};
