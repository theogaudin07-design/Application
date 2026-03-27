/**
 * AppText - Typographie homogène et attrayante (DM Sans)
 * Variantes prédéfinies pour cohérence visuelle dans toute l'app
 */
import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { typography } from '../theme/typography';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'bodySmall' | 'caption' | 'label' | 'button';

interface AppTextProps extends Omit<TextProps, 'style'> {
  variant?: Variant;
  color?: string;
  style?: TextProps['style'];
  children: React.ReactNode;
}

const variantStyles = {
  h1: { fontFamily: typography.fontFamily.bold, fontSize: 28, letterSpacing: -0.5, lineHeight: 34 },
  h2: { fontFamily: typography.fontFamily.bold, fontSize: 24, letterSpacing: -0.3, lineHeight: 30 },
  h3: { fontFamily: typography.fontFamily.semiBold, fontSize: 20, lineHeight: 26 },
  body: { fontFamily: typography.fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: typography.fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: typography.fontFamily.regular, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: typography.fontFamily.medium, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: typography.fontFamily.semiBold, fontSize: 16 },
} as const;

export function AppText({
  variant = 'body',
  color,
  style,
  children,
  ...props
}: AppTextProps) {
  const { theme } = useTheme();
  const baseStyle = variantStyles[variant];
  const textColor = color ?? theme.colors.text;

  return (
    <RNText
      style={[baseStyle, { color: textColor }, style]}
      allowFontScaling={true}
      {...props}
    >
      {children}
    </RNText>
  );
}

/** Style pour texte secondaire (couleur textSecondary du thème) */
export function AppTextSecondary({
  variant = 'caption',
  style,
  children,
  ...props
}: Omit<AppTextProps, 'color'>) {
  const { theme } = useTheme();
  return (
    <AppText variant={variant} color={theme.colors.textSecondary} style={style} {...props}>
      {children}
    </AppText>
  );
}
