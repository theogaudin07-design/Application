/**
 * Boutique - Thèmes débloquables avec XP + Avatars évolutifs (mode test)
 */
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useGamification, UNLOCKABLE_THEMES, EVOLUTIONARY_AVATAR_LINES } from '../contexts/GamificationContext';
import { Card } from '../components/Card';
import { GoldCoin } from '../components/GoldCoin';

export function BoutiqueScreen() {
  const { theme } = useTheme();
  const { totalXp, isThemeUnlocked, selectedEvolutionaryLine, selectEvolutionaryLine, clearEvolutionaryLine } = useGamification();
  const styles = createStyles(theme);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Boutique</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Débloque des thèmes avec ton XP
          </Text>
        </View>
        <GoldCoin amount={totalXp} size="lg" />
      </View>

      <View style={[styles.xpBar, { backgroundColor: theme.colors.surfaceMuted }]}>
        <View style={[styles.xpFill, { backgroundColor: theme.colors.primary, width: `${Math.min(100, (totalXp % 400) / 4)}%` }]} />
        <Text style={[styles.xpText, { color: theme.colors.text }]}>{totalXp} XP</Text>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Thèmes</Text>
        {UNLOCKABLE_THEMES.map((t) => {
          const unlocked = isThemeUnlocked(t.id);
          return (
            <Card key={t.id} style={[styles.themeCard, unlocked && { borderColor: t.colors.primary, borderWidth: 2 }]}>
              <View style={[styles.themePreview, { backgroundColor: t.colors.primary + '30' }]}>
                <View style={[styles.themeDot, { backgroundColor: t.colors.primary }]} />
              </View>
              <View style={styles.themeInfo}>
                <Text style={[styles.themeName, { color: theme.colors.text }]}>{t.label}</Text>
                <View style={styles.themeCostRow}>
                  {!unlocked && <GoldCoin amount={t.xpRequired} size="sm" />}
                  <Text style={[styles.themeCost, { color: theme.colors.textSecondary }]}>
                    {unlocked ? '✓ Débloqué' : `${t.xpRequired} XP requis`}
                  </Text>
                </View>
              </View>
              {unlocked && (
                <View style={[styles.unlockedBadge, { backgroundColor: t.colors.primary + '30' }]}>
                  <Text style={[styles.unlockedText, { color: t.colors.primary }]}>✓</Text>
                </View>
              )}
            </Card>
          );
        })}

        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24 }]}>
          Avatars évolutifs
          <Text style={[styles.testBadge, { color: theme.colors.textMuted }]}> (test)</Text>
        </Text>
        <Text style={[styles.subsectionHint, { color: theme.colors.textSecondary }]}>
          Toutes débloquées en mode test. Choisis une lignée — elle évolue selon ton niveau.
        </Text>
        <View style={styles.avatarRow}>
          <TouchableOpacity
            style={[
              styles.avatarCard,
              !selectedEvolutionaryLine && { borderColor: theme.colors.primary, borderWidth: 2 },
            ]}
            onPress={clearEvolutionaryLine}
          >
            <Text style={styles.avatarEmoji}>🔄</Text>
            <Text style={[styles.avatarLabel, { color: theme.colors.text }]}>Par défaut</Text>
          </TouchableOpacity>
          {EVOLUTIONARY_AVATAR_LINES.map((line) => {
            const selected = selectedEvolutionaryLine === line.id;
            const firstStage = line.stages[0];
            return (
              <TouchableOpacity
                key={line.id}
                style={[styles.avatarCard, selected && { borderColor: theme.colors.primary, borderWidth: 2 }]}
                onPress={() => selectEvolutionaryLine(line.id)}
              >
                <Text style={styles.avatarEmoji}>{firstStage.emoji}</Text>
                <Text style={[styles.avatarLabel, { color: theme.colors.text }]}>{line.label}</Text>
                <Text style={[styles.avatarStatus, { color: theme.colors.textMuted }]}>✓ Test</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>
          Révise, nourris ta créature et complète des défis pour gagner de l'XP. Les thèmes s'appliquent dans Paramètres.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; medium: string; semiBold: string; bold: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1 },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 20,
      marginTop: 16,
      marginBottom: 4,
    },
    title: { fontSize: 24, fontFamily: f?.bold },
    subtitle: { fontSize: 15, fontFamily: f?.regular, marginTop: 4 },
    xpBar: {
      height: 36,
      marginHorizontal: 20,
      marginTop: 20,
      borderRadius: 18,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    xpFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 18 },
    xpText: { fontSize: 14, fontFamily: f?.bold, zIndex: 1 },
    list: { flex: 1 },
    listContent: { padding: 20, paddingBottom: 40 },
    sectionTitle: { fontSize: 18, fontFamily: f?.bold, marginBottom: 16 },
    themeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      marginBottom: 12,
    },
    themePreview: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    themeDot: { width: 24, height: 24, borderRadius: 12 },
    themeInfo: { flex: 1 },
    themeName: { fontSize: 16, fontFamily: f?.bold },
    themeCostRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
    themeCost: { fontSize: 13, fontFamily: f?.regular },
    unlockedBadge: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    unlockedText: { fontSize: 18, fontFamily: f?.bold },
    testBadge: { fontSize: 14, fontFamily: f?.regular },
    subsectionHint: { fontSize: 13, fontFamily: f?.regular, marginBottom: 12 },
    avatarRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    avatarCard: {
      width: 72,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceMuted,
    },
    avatarEmoji: { fontSize: 32, marginBottom: 4 },
    avatarLabel: { fontSize: 11, fontFamily: f?.semiBold },
    avatarStatus: { fontSize: 9, marginTop: 2 },
    hint: { fontSize: 13, fontFamily: f?.regular, marginTop: 24, textAlign: 'center', lineHeight: 20 },
  });
}
