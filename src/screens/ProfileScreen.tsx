/**
 * Profil enrichi - Badges, XP, prénom créature, mini aperçu
 */
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useGamification, BADGES } from '../contexts/GamificationContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { getCreatureStats } from '../services/creatureStats';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { WeeklyStatsChart } from '../components/WeeklyStatsChart';

const LEVEL_EMOJI = ['🥚', '🐣', '🐥', '🐤', '🦅', '🦜', '🐉', '🌟'];
const LEVEL_THRESHOLDS = [0, 30, 60, 120, 200, 300, 450, 600];

export function ProfileScreen() {
  const { session, signOut } = useAuth();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { totalXp, level, xp, getUnlockedBadges, selectedAvatar } = useGamification();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getCreatureStats>> | null>(null);
  const styles = createStyles(theme);

  const loadStats = useCallback(async () => {
    const s = await getCreatureStats();
    setStats(s);
  }, []);

  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));

  const creatureName = stats?.creatureName;
  const levelIndex = stats
    ? Math.min(
        LEVEL_THRESHOLDS.findIndex((t) => (stats.totalStudyMinutes ?? 0) < t) ?? LEVEL_THRESHOLDS.length,
        LEVEL_THRESHOLDS.length - 1
      )
    : 0;
  const displayEmoji = selectedAvatar ?? LEVEL_EMOJI[levelIndex];
  const unlockedBadges = getUnlockedBadges();
  const [badgesLivretVisible, setBadgesLivretVisible] = useState(false);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.scrollContent}
    >
      <Text style={[styles.title, { color: theme.colors.text }]}>{t.profile.title}</Text>

      {/* Mini créature + XP + niveau */}
      <Card style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={[styles.creaturePreview, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={styles.creatureEmoji}>{displayEmoji}</Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={[styles.creatureName, { color: theme.colors.text }]}>
              {creatureName ? `👋 ${creatureName}` : t.profile.myCreature}
            </Text>
            <Text style={[styles.xpText, { color: theme.colors.primary }]}>{totalXp} XP</Text>
            <Text style={[styles.levelText, { color: theme.colors.textSecondary }]}>
              Niveau {level} • {xp}/100 XP
            </Text>
          </View>
        </View>
      </Card>

      {/* Statistiques hebdomadaires */}
      <Card style={styles.statsCard}>
        <WeeklyStatsChart />
        <TouchableOpacity onPress={() => navigation.navigate('Stats')} style={styles.statsLink}>
          <Text style={[styles.statsLinkText, { color: theme.colors.primary }]}>Voir toutes les stats →</Text>
        </TouchableOpacity>
      </Card>

      {/* Boutique */}
      <TouchableOpacity onPress={() => navigation.navigate('Boutique')}>
        <Card style={styles.boutiqueCard}>
          <Text style={styles.boutiqueIcon}>🛒</Text>
          <View style={styles.boutiqueText}>
            <Text style={[styles.boutiqueTitle, { color: theme.colors.text }]}>{t.profile.shop}</Text>
            <Text style={[styles.boutiqueDesc, { color: theme.colors.textSecondary }]}>
              {t.profile.themesUnlockable}
            </Text>
          </View>
          <Text style={[styles.boutiqueArrow, { color: theme.colors.primary }]}>→</Text>
        </Card>
      </TouchableOpacity>

      {/* Badges - livret cliquable */}
      <TouchableOpacity onPress={() => setBadgesLivretVisible(true)}>
        <Card style={styles.badgesCard}>
          <Text style={styles.badgesLivretIcon}>🏅</Text>
          <View style={styles.badgesLivretText}>
            <Text style={[styles.badgesLivretTitle, { color: theme.colors.text }]}>{t.profile.badges}</Text>
            <Text style={[styles.badgesLivretDesc, { color: theme.colors.textSecondary }]}>
              {unlockedBadges.length}/{BADGES.length} {t.profile.unlocked}
            </Text>
          </View>
          <Text style={[styles.badgesLivretArrow, { color: theme.colors.primary }]}>→</Text>
        </Card>
      </TouchableOpacity>

      <Modal visible={badgesLivretVisible} animationType="slide" transparent>
        <View style={[styles.livretOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.livretContent, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.livretHeader}>
              <Text style={[styles.livretTitle, { color: theme.colors.text }]}>{t.profile.badgeBook}</Text>
              <TouchableOpacity onPress={() => setBadgesLivretVisible(false)} style={styles.livretClose}>
                <Text style={{ fontSize: 24, color: theme.colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.livretScroll} showsVerticalScrollIndicator={false}>
              {BADGES.map((b) => {
                const unlocked = unlockedBadges.some((u) => u.id === b.id);
                return (
                  <View
                    key={b.id}
                    style={[
                      styles.livretBadgeRow,
                      {
                        backgroundColor: unlocked ? theme.colors.primary + '12' : theme.colors.background + '80',
                        borderBottomColor: theme.colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.livretBadgeIcon, { opacity: unlocked ? 1 : 0.4 }]}>{b.icon}</Text>
                    <View style={styles.livretBadgeInfo}>
                      <Text style={[styles.livretBadgeLabel, { color: theme.colors.text }]}>{b.label}</Text>
                      <Text style={[styles.livretBadgeHint, { color: theme.colors.textSecondary }]}>
                        {unlocked ? t.profile.unlockedSingle : `${b.xpRequired} ${t.profile.xpRequired}`}
                      </Text>
                    </View>
                    {unlocked && <Text style={{ color: theme.colors.primary, fontSize: 18 }}>✓</Text>}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{t.profile.email}</Text>
        <Text style={[styles.email, { color: theme.colors.text }]}>
          {session?.user?.email ?? t.profile.notConnected}
        </Text>
      </Card>

      <Button title={t.profile.logout} onPress={signOut} variant="outline" style={styles.logoutBtn} />
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; medium: string; semiBold: string; bold: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 24, paddingBottom: 48 },
    title: { fontSize: 26, fontFamily: f?.bold, marginBottom: 24 },
    heroCard: { marginBottom: 20 },
    boutiqueCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    boutiqueIcon: { fontSize: 32, marginRight: 16 },
    boutiqueText: { flex: 1 },
    boutiqueTitle: { fontSize: 17, fontFamily: f?.bold },
    boutiqueDesc: { fontSize: 13, fontFamily: f?.regular, marginTop: 2 },
    boutiqueArrow: { fontSize: 20, fontFamily: f?.semiBold },
    heroRow: { flexDirection: 'row', alignItems: 'center' },
    creaturePreview: {
      width: 80,
      height: 80,
      borderRadius: 40,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 20,
    },
    creatureEmoji: { fontSize: 48 },
    heroInfo: { flex: 1 },
    creatureName: { fontSize: 20, fontFamily: f?.bold, marginBottom: 4 },
    xpText: { fontSize: 18, fontFamily: f?.semiBold, marginBottom: 2 },
    levelText: { fontSize: 14 },
    statsCard: { marginBottom: 20 },
    statsLink: { marginTop: 12, paddingVertical: 8, alignItems: 'center' },
    statsLinkText: { fontSize: 14, fontFamily: f?.semiBold },
    badgesCard: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    badgesLivretIcon: { fontSize: 28, marginRight: 16 },
    badgesLivretText: { flex: 1 },
    badgesLivretTitle: { fontSize: 16, fontFamily: f?.bold },
    badgesLivretDesc: { fontSize: 12, fontFamily: f?.regular, marginTop: 2 },
    badgesLivretArrow: { fontSize: 18, fontFamily: f?.semiBold },
    livretOverlay: { flex: 1, justifyContent: 'flex-end' },
    livretContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '70%' },
    livretHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
    livretTitle: { fontSize: 18, fontFamily: f?.bold },
    livretClose: { padding: 8 },
    livretScroll: { maxHeight: 400, padding: 16 },
    livretBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      marginBottom: 8,
      borderBottomWidth: 1,
    },
    livretBadgeIcon: { fontSize: 28, marginRight: 14 },
    livretBadgeInfo: { flex: 1 },
    livretBadgeLabel: { fontSize: 15, fontFamily: f?.semiBold },
    livretBadgeHint: { fontSize: 12, marginTop: 2 },
    label: { fontSize: 12, fontFamily: f?.regular, marginBottom: 4 },
    email: { fontSize: 18, fontFamily: f?.semiBold },
    logoutBtn: { marginTop: 32 },
  });
}
