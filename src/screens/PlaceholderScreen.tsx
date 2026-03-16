/**
 * Écran placeholder pour les fonctionnalités à venir
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

const COMING_FEATURES = [
  'Acides gras et glucides',
  'Jeux générés par IA',
  'Plus de decks flashcards',
  'Statistiques hebdomadaires',
];

export function PlaceholderScreen({ navigation }: { navigation: { goBack: () => void } }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bientôt disponible</Text>
      <Text style={styles.subtitle}>
        Ces fonctionnalités sont en développement
      </Text>

      {COMING_FEATURES.map((feature, i) => (
        <Card key={i} style={styles.featureCard}>
          <Text style={styles.featureText}>✨ {feature}</Text>
        </Card>
      ))}

      <Button title="Retour" onPress={() => navigation.goBack()} variant="primary" style={styles.backBtn} />
    </View>
  );
}

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { flex: 1, padding: 24, backgroundColor: theme.colors.background },
    title: { fontSize: 26, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
    subtitle: { fontSize: 16, color: theme.colors.textSecondary, marginBottom: 24 },
    featureCard: { marginBottom: 12 },
    featureText: { fontSize: 16, color: theme.colors.text },
    backBtn: { marginTop: 24 },
  });
}
