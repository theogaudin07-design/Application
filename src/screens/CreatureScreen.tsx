/**
 * Ma Créature - Gamification premium
 * XP, niveaux, badges, défis quotidien/hebdo, avatars, évolution
 */
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import { useFocusEffect } from '@react-navigation/native';
import { useGamification, EVOLUTIONARY_AVATAR_LINES, PREMIUM_AVATAR_LINES } from '../contexts/GamificationContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Creature3D } from '../components/Creature3D';
import { Sandwich3D } from '../components/Sandwich3D';
import {
  getCreatureStats,
  feedCreature,
  getStreak,
  setWeeklyChallenge,
  setDailyChallenge,
  setCreatureName,
  type CreatureStats,
} from '../services/creatureStats';
import { hapticSuccess, hapticSelection } from '../utils/haptics';

const DAILY_PRESETS = [
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1h', minutes: 60 },
];

const CHALLENGE_PRESETS = [
  { label: '2h', minutes: 120 },
  { label: '5h', minutes: 300 },
  { label: '10h', minutes: 600 },
];

export function CreatureScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { totalXp, level, xp, getUnlockedBadges, getLockedBadges, refreshFromStats, selectedEvolutionaryLine } = useGamification();
  const styles = createStyles(theme);

  const [stats, setStats] = useState<CreatureStats>({
    totalStudyMinutes: 0,
    correctAnswers: 0,
    sandwiches: 0,
    pomodoroSessions: 0,
    level: 1,
    createdAt: new Date().toISOString(),
  });
  const [streak, setStreak] = useState(0);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [challengeInput, setChallengeInput] = useState('');
  const [dailyInput, setDailyInput] = useState('');
  const [dailyTarget, setDailyTarget] = useState(30);
  const [justFed, setJustFed] = useState(false);
  const [justLevelUp, setJustLevelUp] = useState(false);
  const prevLevelRef = useRef(1);

  const loadStats = useCallback(async () => {
    const s = await getCreatureStats();
    setStats(s);
    const str = await getStreak();
    setStreak(str);
    setDailyTarget(s.dailyChallengeMinutes ?? 30);
    refreshFromStats();
    const newLevel = s.level ?? 1;
    if (newLevel > prevLevelRef.current) {
      setJustLevelUp(true);
      setTimeout(() => setJustLevelUp(false), 1200);
    }
    prevLevelRef.current = newLevel;
  }, [refreshFromStats]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useFocusEffect(() => {
    loadStats();
  });

  /** Évolution : lignée sélectionnée en boutique (mode test) ou poussin par défaut */
  const line =
    [...EVOLUTIONARY_AVATAR_LINES, ...PREMIUM_AVATAR_LINES].find((l) => l.id === selectedEvolutionaryLine) ?? EVOLUTIONARY_AVATAR_LINES[0];
  const stages = line.stages;
  const evolutionIndex = Math.min(Math.max(0, level - 1), stages.length - 1);
  const displayEmoji = stages[evolutionIndex].emoji;
  const displayLevel = evolutionIndex;
  const weeklyTarget = stats.weeklyChallengeMinutes ?? 300;
  const weeklyCurrent = stats.weeklyMinutesThisWeek ?? 0;
  const weeklyProgress = Math.min(1, weeklyCurrent / weeklyTarget);
  const today = new Date().toISOString().slice(0, 10);
  const dailyCurrent = stats.dailyChallengeDate === today ? (stats.dailyMinutesToday ?? 0) : 0;
  const dailyTargetVal = stats.dailyChallengeMinutes ?? 30;
  const dailyProgress = Math.min(1, dailyCurrent / dailyTargetVal);
  const xpForNextLevel = 100 - (xp % 100);
  const progress = (xp % 100) / 100;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Ma Créature</Text>
      <Text style={styles.subtitle}>
        {stats.creatureName ? `${stats.creatureName} évolue au fil de tes révisions` : 'Elle évolue au fil de tes révisions'}
      </Text>

      <Card style={styles.creatureCard}>
        <TouchableOpacity
          style={styles.nameRow}
          onPress={() => {
            hapticSelection();
            setNameInput(stats.creatureName ?? '');
            setShowNameModal(true);
          }}
        >
          <Text style={[styles.creatureName, { color: theme.colors.text }]}>
            {stats.creatureName ? `👋 ${stats.creatureName}` : 'Choisir un prénom'}
          </Text>
          <Text style={[styles.editHint, { color: theme.colors.primary }]}>✏️</Text>
        </TouchableOpacity>
        <Creature3D
          level={displayLevel}
          emojiFallback={displayEmoji}
          style={styles.creature3D}
          selectedLineId={selectedEvolutionaryLine}
          celebrateFeed={justFed}
          celebrateLevelUp={justLevelUp}
        />
        <View style={styles.feedRow}>
          <View style={[styles.sandwichBadge, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={[styles.sandwichCount, { color: theme.colors.text }]}>🥪 {stats.sandwiches ?? 0}</Text>
          </View>
          <Button
            title="Nourrir (+15 XP)"
            onPress={async () => {
              const next = await feedCreature();
              if (next) {
                hapticSuccess();
                setJustFed(true);
                setTimeout(() => setJustFed(false), 800);
                loadStats();
              }
            }}
            variant="primary"
            style={styles.feedBtn}
          />
        </View>
        <View style={styles.xpRow}>
          <Text style={styles.level}>Niveau {level}</Text>
          <Text style={[styles.xpText, { color: theme.colors.primary }]}>{totalXp} XP</Text>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceMuted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress * 100}%`,
                backgroundColor: theme.colors.primary,
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {xp % 100} / 100 XP → {xpForNextLevel} XP pour niveau {level + 1}
        </Text>
      </Card>

      <Card style={styles.badgesCard}>
        <Text style={styles.badgeTitle}>Mes défis</Text>
        <View style={styles.challengeSection}>
          <View style={styles.challengeHeader}>
            <Text style={[styles.challengeLabel, { color: theme.colors.text }]}>Quotidien</Text>
            <Text style={[styles.challengeValue, { color: theme.colors.secondary }]}>
              {dailyCurrent} / {dailyTargetVal} min
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceMuted }]}>
            <View style={[styles.progressFill, { width: `${dailyProgress * 100}%`, backgroundColor: theme.colors.secondary }]} />
          </View>
          {dailyProgress >= 1 && dailyTargetVal > 0 && (
            <Text style={[styles.successMsg, { color: theme.colors.secondary }]}>🎉 Objectif du jour atteint !</Text>
          )}
          <TouchableOpacity style={[styles.challengeBtn, { backgroundColor: theme.colors.secondary + '20', marginTop: 8 }]} onPress={() => setShowDailyModal(true)}>
            <Text style={[styles.challengeBtnText, { color: theme.colors.secondary }]}>Modifier</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.challengeSection, styles.challengeSectionBorder, { borderTopColor: theme.colors.border }]}>
          <View style={styles.challengeHeader}>
            <Text style={[styles.challengeLabel, { color: theme.colors.text }]}>Hebdomadaire</Text>
            <Text style={[styles.challengeValue, { color: theme.colors.primary }]}>
              {weeklyCurrent} / {weeklyTarget} min
            </Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.colors.surfaceMuted }]}>
            <View style={[styles.progressFill, { width: `${weeklyProgress * 100}%`, backgroundColor: theme.colors.primary }]} />
          </View>
          <TouchableOpacity
            style={[styles.challengeBtn, { backgroundColor: theme.colors.primary + '20', marginTop: 8 }]}
            onPress={() => setShowChallengeModal(true)}
          >
            <Text style={[styles.challengeBtnText, { color: theme.colors.primary }]}>Modifier</Text>
          </TouchableOpacity>
        </View>
      </Card>

      <TouchableOpacity onPress={() => navigation.navigate('Profil', { screen: 'Boutique' })}>
        <Card style={[styles.badgesCard, styles.boutiqueLink]}>
          <Text style={styles.boutiqueLinkIcon}>🛒</Text>
          <View style={styles.boutiqueLinkText}>
            <Text style={[styles.boutiqueLinkTitle, { color: theme.colors.text }]}>Boutique</Text>
            <Text style={[styles.boutiqueLinkDesc, { color: theme.colors.textSecondary }]}>
              Thèmes débloquables avec ton XP
            </Text>
          </View>
          <Text style={[styles.boutiqueLinkArrow, { color: theme.colors.primary }]}>→</Text>
        </Card>
      </TouchableOpacity>

      <Card style={styles.badgesCard}>
        <Text style={styles.statTitle}>Statistiques</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statItem, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.totalStudyMinutes}</Text>
            <Text style={[styles.statUnit, { color: theme.colors.textSecondary }]}>min total</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.correctAnswers}</Text>
            <Text style={[styles.statUnit, { color: theme.colors.textSecondary }]}>bonnes réponses</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{stats.sandwiches ?? 0}</Text>
            <Text style={[styles.statUnit, { color: theme.colors.textSecondary }]}>🥪 sandwiches</Text>
          </View>
          <View style={[styles.statItem, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>{streak}</Text>
            <Text style={[styles.statUnit, { color: theme.colors.textSecondary }]}>🔥 série (jours)</Text>
          </View>
        </View>
      </Card>

      <Card style={styles.badgesCard}>
        <Text style={styles.badgeTitle}>Récompenses</Text>
        <View style={styles.rewardRow}>
          <Sandwich3D size={64} />
          <View style={styles.rewardText}>
            <Text style={[styles.rewardCount, { color: theme.colors.text }]}>
              {stats.sandwiches ?? 0} sandwich{stats.sandwiches !== 1 ? 's' : ''}
            </Text>
            <Text style={[styles.rewardHint, { color: theme.colors.textSecondary }]}>
              Gagnés en révisant et en faisant des Pomodoro. Nourris ta créature pour gagner de l'XP !
            </Text>
          </View>
        </View>
      </Card>

      <TouchableOpacity onPress={() => navigation.navigate('Profil')}>
        <Card style={[styles.badgesCard, styles.badgesLinkCard]}>
          <Text style={styles.badgesLinkIcon}>🏅</Text>
          <View style={styles.badgesLinkText}>
            <Text style={[styles.badgesLinkTitle, { color: theme.colors.text }]}>Voir mes badges</Text>
            <Text style={[styles.badgesLinkDesc, { color: theme.colors.textSecondary }]}>
              {getUnlockedBadges().length} débloqués • Profil
            </Text>
          </View>
          <Text style={[styles.badgesLinkArrow, { color: theme.colors.primary }]}>→</Text>
        </Card>
      </TouchableOpacity>

      <Text style={styles.hint}>
        Révisons ensemble ! Chaque session rapporte des sandwiches. Nourris ta créature pour gagner de l'XP et la faire évoluer.
      </Text>

      <Modal visible={showNameModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Prénom de ta créature</Text>
            <Text style={[styles.modalHint, { color: theme.colors.textSecondary }]}>
              Donne-lui un prénom pour la personnaliser davantage !
            </Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: Pépito, Nugget, Luna..."
              placeholderTextColor={theme.colors.textSecondary}
              value={nameInput}
              onChangeText={setNameInput}
              autoCapitalize="words"
              maxLength={20}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setShowNameModal(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={async () => {
                  await setCreatureName(nameInput);
                  setShowNameModal(false);
                  loadStats();
                }}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Valider</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDailyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Objectif quotidien (minutes)</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: 30"
              placeholderTextColor={theme.colors.textSecondary}
              value={dailyInput}
              onChangeText={setDailyInput}
              keyboardType="number-pad"
            />
            <View style={styles.challengePresets}>
              {DAILY_PRESETS.map((p) => (
                <TouchableOpacity
                  key={p.label}
                  style={[styles.presetBtn, { backgroundColor: theme.colors.secondary + '20' }]}
                  onPress={async () => {
                    await setDailyChallenge(p.minutes);
                    setDailyInput('');
                    setShowDailyModal(false);
                    loadStats();
                  }}
                >
                  <Text style={[styles.presetText, { color: theme.colors.secondary }]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setShowDailyModal(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.secondary }]}
                onPress={async () => {
                  const n = parseInt(dailyInput, 10);
                  if (!isNaN(n) && n > 0) {
                    await setDailyChallenge(n);
                    setDailyInput('');
                    setShowDailyModal(false);
                    loadStats();
                  }
                }}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Valider</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showChallengeModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Objectif hebdo (minutes)</Text>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ex: 300 pour 5h"
              placeholderTextColor={theme.colors.textSecondary}
              value={challengeInput}
              onChangeText={setChallengeInput}
              keyboardType="number-pad"
            />
            <View style={styles.challengePresets}>
              {CHALLENGE_PRESETS.map((p) => (
                <TouchableOpacity
                  key={p.label}
                  style={[styles.presetBtn, { backgroundColor: theme.colors.primary + '20' }]}
                  onPress={async () => {
                    await setWeeklyChallenge(p.minutes);
                    setChallengeInput('');
                    setShowChallengeModal(false);
                    loadStats();
                  }}
                >
                  <Text style={[styles.presetText, { color: theme.colors.primary }]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setShowChallengeModal(false)}>
                <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={async () => {
                  const n = parseInt(challengeInput, 10);
                  if (!isNaN(n) && n > 0) {
                    await setWeeklyChallenge(n);
                    setChallengeInput('');
                    setShowChallengeModal(false);
                    loadStats();
                  }
                }}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.buttonText }]}>Valider</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { regular: string; medium: string; semiBold: string; bold: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    scrollContent: { flexGrow: 1, padding: 24, paddingBottom: 40 },
    title: { fontSize: 26, fontFamily: f?.bold, color: theme.colors.text, marginBottom: 8 },
    subtitle: { fontSize: 16, fontFamily: f?.regular, color: theme.colors.textSecondary, marginBottom: 24 },
    creatureCard: { alignItems: 'center', marginBottom: 16 },
    nameRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    creatureName: { fontSize: 18, fontFamily: f?.semiBold },
    editHint: { fontSize: 12, marginLeft: 6 },
    creature3D: { marginBottom: 12 },
    feedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    sandwichBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
    sandwichCount: { fontSize: 16, fontFamily: f?.bold },
    feedBtn: { flex: 1 },
    emoji: { fontSize: 80, marginBottom: 12 },
    xpRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: 12 },
    level: { fontSize: 20, fontFamily: f?.semiBold, color: theme.colors.text },
    xpText: { fontSize: 16, fontFamily: f?.bold },
    avatarsCard: { marginTop: 16 },
    avatarsRow: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
    avatarBtn: { alignItems: 'center', padding: 12, borderRadius: 12, minWidth: 70 },
    avatarEmoji: { fontSize: 32, marginBottom: 4 },
    avatarLabel: { fontSize: 11 },
    lockedHint: { fontSize: 13, alignSelf: 'center', marginTop: 8 },
    progressBar: { height: 8, borderRadius: 4, width: '100%', overflow: 'hidden', marginBottom: 8 },
    progressFill: { height: '100%', borderRadius: 4 },
    progressText: { fontSize: 12, color: theme.colors.textSecondary },
    statTitle: { fontSize: 18, fontFamily: f?.semiBold, color: theme.colors.text, marginBottom: 12 },
    stat: { fontSize: 16, color: theme.colors.textSecondary, marginBottom: 4 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    statItem: { flex: 1, minWidth: '45%', padding: 14, borderRadius: 12, alignItems: 'center' },
    statValue: { fontSize: 22, fontFamily: f?.bold },
    statUnit: { fontSize: 12, marginTop: 4 },
    challengeSection: { marginBottom: 4 },
    challengeSectionBorder: { marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
    challengeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    challengeLabel: { fontSize: 15, fontFamily: f?.semiBold },
    challengeValue: { fontSize: 14, fontFamily: f?.bold },
    successMsg: { fontSize: 13, fontFamily: f?.semiBold, marginBottom: 4 },
    boutiqueLink: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
    boutiqueLinkIcon: { fontSize: 28, marginRight: 14 },
    boutiqueLinkText: { flex: 1 },
    boutiqueLinkTitle: { fontSize: 16, fontFamily: f?.bold },
    boutiqueLinkDesc: { fontSize: 13, fontFamily: f?.regular, marginTop: 2 },
    boutiqueLinkArrow: { fontSize: 20, fontFamily: f?.semiBold },
    badgesCard: { marginTop: 16 },
    badgesLinkCard: { flexDirection: 'row', alignItems: 'center' },
    badgesLinkIcon: { fontSize: 28, marginRight: 14 },
    badgesLinkText: { flex: 1 },
    badgesLinkTitle: { fontSize: 16, fontFamily: f?.bold },
    badgesLinkDesc: { fontSize: 13, fontFamily: f?.regular, marginTop: 2 },
    badgesLinkArrow: { fontSize: 20, fontFamily: f?.semiBold },
    rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    rewardText: { flex: 1 },
    rewardCount: { fontSize: 18, fontFamily: f?.bold },
    rewardHint: { fontSize: 13, marginTop: 4 },
    badgeTitle: { fontSize: 16, fontFamily: f?.semiBold, color: theme.colors.text, marginBottom: 12 },
    badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    badge: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    badgeIcon: { fontSize: 18 },
    badgeLabel: { fontSize: 13, fontFamily: f?.semiBold },
    hint: {
      marginTop: 24,
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      fontStyle: 'italic',
    },
    challengeBtn: { marginTop: 12, padding: 12, borderRadius: 10, alignItems: 'center' },
    challengeBtnText: { fontSize: 14, fontFamily: f?.semiBold },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
    modalBox: { width: '100%', maxWidth: 340, borderRadius: 16, padding: 24 },
    modalTitle: { fontSize: 18, fontFamily: f?.bold, marginBottom: 8 },
    modalHint: { fontSize: 14, marginBottom: 16 },
    input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
    challengePresets: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    presetBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
    presetText: { fontSize: 14, fontFamily: f?.semiBold },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    modalBtn: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10 },
    modalBtnText: { color: '#fff', fontFamily: f?.semiBold },
  });
}
