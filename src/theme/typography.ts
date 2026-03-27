/**
 * Typographie Premium - DM Sans
 * Police dédiée, moderne, lisible, professionnelle
 */
export const typography = {
  fontFamily: {
    regular: 'DMSans_400Regular',
    medium: 'DMSans_500Medium',
    semiBold: 'DMSans_600SemiBold',
    bold: 'DMSans_700Bold',
  },
  /** Variantes prédéfinies pour cohérence */
  variants: {
    h1: { fontFamily: 'DMSans_700Bold', fontSize: 28, letterSpacing: -0.5 },
    h2: { fontFamily: 'DMSans_700Bold', fontSize: 24, letterSpacing: -0.3 },
    h3: { fontFamily: 'DMSans_600SemiBold', fontSize: 20 },
    body: { fontFamily: 'DMSans_400Regular', fontSize: 16, lineHeight: 24 },
    bodySmall: { fontFamily: 'DMSans_400Regular', fontSize: 14, lineHeight: 20 },
    caption: { fontFamily: 'DMSans_400Regular', fontSize: 12, lineHeight: 16 },
    button: { fontFamily: 'DMSans_600SemiBold', fontSize: 16 },
    label: { fontFamily: 'DMSans_500Medium', fontSize: 14 },
  },
} as const;
