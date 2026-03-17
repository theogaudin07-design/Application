/**
 * Boutique - Thèmes XP + Cosmétiques premium (thèmes, skins)
 * Prix fictifs. En mode démo : tous testables sans payer.
 */
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useGamification, UNLOCKABLE_THEMES, EVOLUTIONARY_AVATAR_LINES, PREMIUM_AVATAR_LINES } from '../contexts/GamificationContext';
import { Card } from '../components/Card';
import { GoldCoin } from '../components/GoldCoin';
import { typography } from '../theme/typography';
import { shadows } from '../theme/designTokens';

/** Cosmétiques premium - thèmes/skins avec prix fictifs */
const PREMIUM_COSMETICS = [
  { id: 'neon', label: 'Neon', icon: '✨', color: '#A855F7', price: '4,99 €', desc: 'Thème violet électrique' },
  { id: 'royal', label: 'Royal', icon: '👑', color: '#EAB308', price: '4,99 €', desc: 'Thème or et pourpre' },
  { id: 'sunset_pro', label: 'Sunset Pro', icon: '🌇', color: '#F97316', price: '9,99 €', desc: 'Palette coucher de soleil étendue' },
  { id: 'pack_complet', label: 'Pack Complet', icon: '🎨', color: '#6366F1', price: '14,99 €', desc: 'Tous les thèmes premium' },
];

export function BoutiqueScreen() {
  const { theme, setSelectedThemeId, selectedThemeId } = useTheme();
  const { session, isDemoMode } = useAuth();
  const { totalXp, isThemeUnlocked, selectedEvolutionaryLine, selectEvolutionaryLine, clearEvolutionaryLine } = useGamification();
  const styles = createStyles(theme);
  const canTestPremium = isDemoMode || !session;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Boutique</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Thèmes, skins et cosmétiques
          </Text>
        </View>
        <GoldCoin amount={totalXp} size="lg" />
      </View>

      <View style={[styles.xpBar, { backgroundColor: theme.colors.surfaceMuted }]}>
        <View style={[styles.xpFill, { backgroundColor: theme.colors.primary, width: `${Math.min(100, (totalXp % 400) / 4)}%` }]} />
        <Text style={[styles.xpText, { color: theme.colors.text }]}>{totalXp} XP</Text>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {/* Thèmes XP - débloquables */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Thèmes (XP)</Text>
        <Text style={[styles.sectionHint, { color: theme.colors.textSecondary }]}>
          Débloque avec ton XP en révisant
        </Text>
        {UNLOCKABLE_THEMES.map((t) => {
          const unlocked = isThemeUnlocked(t.id);
          return (
            <Card key={t.id} style={[styles.themeCard, unlocked && { borderColor: t.colors.primary, borderWidth: 2 }, shadows.sm]}>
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

        {/* Cosmétiques premium - testables en démo */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 28 }]}>Cosmétiques premium</Text>
        {canTestPremium && (
          <View style={[styles.demoBadge, { backgroundColor: theme.colors.primary + '25' }]}>
            <Text style={[styles.demoBadgeText, { color: theme.colors.primary }]}>Mode démo : tous testables</Text>
          </View>
        )}
        <Text style={[styles.sectionHint, { color: theme.colors.textSecondary }]}>
          Thèmes et skins exclusifs
        </Text>
        {PREMIUM_COSMETICS.map((item) => {
          const themeId = item.id === 'sunset_pro' ? 'sunset' : item.id === 'pack_complet' ? 'neon' : item.id;
          return (
          <Card key={item.id} style={[styles.premiumCard, shadows.sm]}>
            <View style={[styles.premiumPreview, { backgroundColor: item.color + '25' }]}>
              <Text style={styles.premiumIcon}>{item.icon}</Text>
            </View>
            <View style={styles.premiumInfo}>
              <Text style={[styles.premiumName, { color: theme.colors.text }]}>{item.label}</Text>
              <Text style={[styles.premiumDesc, { color: theme.colors.textSecondary }]}>{item.desc}</Text>
              <View style={styles.premiumPriceRow}>
                {!canTestPremium && <Text style={[styles.premiumPrice, { color: theme.colors.primary }]}>{item.price}</Text>}
                <TouchableOpacity
                  style={[styles.buyBtn, { backgroundColor: canTestPremium ? theme.colors.secondary : theme.colors.primary }]}
                  onPress={() => canTestPremium && setSelectedThemeId(themeId)}
                >
                  <Text style={styles.buyBtnText}>{canTestPremium ? 'Tester' : 'Acheter'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
          );
        })}

        {/* Avatars évolutifs (gratuits) */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 28 }]}>
          Avatars évolutifs
          <Text style={[styles.testBadge, { color: theme.colors.textMuted }]}> (test)</Text>
        </Text>
        <Text style={[styles.subsectionHint, { color: theme.colors.textSecondary }]}>
          Choisis une lignée — elle évolue selon ton niveau.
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

        {/* Avatars premium - testables en démo */}
        <Text style={[styles.sectionTitle, { color: theme.colors.text, marginTop: 24 }]}>Avatars premium</Text>
        <Text style={[styles.subsectionHint, { color: theme.colors.textSecondary }]}>
          {canTestPremium ? 'Mode démo : testables sans payer' : '4,99 € chacun'}
        </Text>
        <View style={styles.avatarRow}>
          {PREMIUM_AVATAR_LINES.map((line) => {
            const selected = selectedEvolutionaryLine === line.id;
            const firstStage = line.stages[0];
            return (
              <TouchableOpacity
                key={line.id}
                style={[
                  styles.avatarCard,
                  styles.avatarCardPremium,
                  selected && { borderColor: theme.colors.primary, borderWidth: 2 },
                ]}
                onPress={() => canTestPremium && selectEvolutionaryLine(line.id)}
              >
                <Text style={styles.avatarEmoji}>{firstStage.emoji}</Text>
                <Text style={[styles.avatarLabel, { color: theme.colors.text }]}>{line.label}</Text>
                <Text style={[styles.avatarStatus, { color: theme.colors.textMuted }]}>
                  {canTestPremium ? 'Tester' : '4,99 €'}
                </Text>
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
    title: { fontSize: 24, fontFamily: typography.fontFamily.bold },
    subtitle: { fontSize: 14, fontFamily: f?.regular, marginTop: 4 },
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
    sectionTitle: { fontSize: 18, fontFamily: typography.fontFamily.bold, marginBottom: 6 },
    sectionHint: { fontSize: 13, fontFamily: f?.regular, marginBottom: 14 },
    themeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      marginBottom: 12,
      borderRadius: 14,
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
    themeName: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
    themeCostRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 },
    themeCost: { fontSize: 13, fontFamily: f?.regular },
    unlockedBadge: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    unlockedText: { fontSize: 18, fontFamily: f?.bold },
    premiumCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      marginBottom: 12,
      borderRadius: 14,
    },
    premiumPreview: {
      width: 52,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    premiumIcon: { fontSize: 26 },
    premiumInfo: { flex: 1 },
    premiumName: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
    premiumDesc: { fontSize: 12, fontFamily: f?.regular, marginTop: 2 },
    premiumPriceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 12 },
    premiumPrice: { fontSize: 16, fontFamily: typography.fontFamily.bold },
    buyBtn: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 10 },
    buyBtnText: { fontSize: 13, fontFamily: typography.fontFamily.semiBold, color: theme.colors.buttonText },
    testBadge: { fontSize: 14, fontFamily: f?.regular },
    subsectionHint: { fontSize: 13, fontFamily: f?.regular, marginBottom: 12 },
    avatarRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    demoBadge: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 8 },
    demoBadgeText: { fontSize: 12, fontFamily: typography.fontFamily.semiBold },
    avatarCard: {
      width: 72,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceMuted,
    },
    avatarCardPremium: { borderWidth: 1, borderColor: theme.colors.border },
    avatarEmoji: { fontSize: 32, marginBottom: 4 },
    avatarLabel: { fontSize: 11, fontFamily: typography.fontFamily.semiBold },
    avatarStatus: { fontSize: 9, marginTop: 2 },
    hint: { fontSize: 13, fontFamily: f?.regular, marginTop: 24, textAlign: 'center', lineHeight: 20 },
  });
}
