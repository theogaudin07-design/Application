/**
 * Hub Sons d'ambiance - Environnement paisible pour réviser et se concentrer
 * Pistes pour aider à réfléchir, créer un cadre propice au travail
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useAmbientSound } from '../contexts/AmbientSoundContext';
import { typography } from '../theme/typography';
import { NO_SOUND_ID } from '../data/ambientSounds';

export function AmbientSoundsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { sounds, playingSoundId, isPaused, toggleSound, stopSound } = useAmbientSound();
  const styles = createStyles(theme);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { backgroundColor: theme.colors.primary + '0D', borderRadius: 24, padding: 24, marginBottom: 28 }]}>
          <Text style={styles.heroIcon}>🎵</Text>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>{t.sounds.title}</Text>
          <Text style={[styles.heroSubtitle, { color: theme.colors.textSecondary }]}>{t.sounds.subtitle}</Text>
        </View>

        {playingSoundId && (
          <TouchableOpacity
            style={[styles.stopBtn, { backgroundColor: (theme.colors.error ?? '#EF4444') + '20', borderColor: theme.colors.error ?? '#EF4444' }]}
            onPress={stopSound}
          >
            <Text style={styles.stopBtnIcon}>⏹</Text>
            <Text style={[styles.stopBtnText, { color: theme.colors.error ?? '#EF4444' }]}>{t.sounds.stop}</Text>
          </TouchableOpacity>
        )}

        <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>{t.sounds.pickTrack}</Text>

        {sounds.map((s) => {
          const isActive = playingSoundId === s.id;
          const isPlaying = isActive && !isPaused;
          const label = (t.sounds as Record<string, string>)[s.id] ?? s.label;
          const desc = (t.sounds as Record<string, string>)[`${s.id}Desc`] ?? s.desc;

          return (
            <TouchableOpacity
              key={s.id}
              style={[
                styles.card,
                {
                  backgroundColor: isPlaying ? theme.colors.primary + '18' : theme.colors.surface,
                  borderLeftColor: isPlaying ? theme.colors.primary : theme.colors.border,
                  ...Platform.select({
                    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
                    android: { elevation: 4 },
                  }),
                },
              ]}
              onPress={() => toggleSound(s.id)}
              activeOpacity={0.85}
            >
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.primary + '22' }]}>
                <Text style={styles.icon}>{s.icon}</Text>
              </View>
              <View style={styles.textWrap}>
                <Text style={[styles.label, { color: theme.colors.text }]}>{label}</Text>
                <Text style={[styles.desc, { color: theme.colors.textSecondary }]}>{desc}</Text>
              </View>
              <View style={[styles.playBadge, { backgroundColor: isActive ? theme.colors.primary : theme.colors.surfaceMuted }]}>
                <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <Text style={[styles.hint, { color: theme.colors.textMuted }]}>{t.sounds.pomodoroHint}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontSize?: Record<string, number> }) {
  const fs = theme.fontSize ?? { sm: 14, md: 16, lg: 18, xl: 20, xxl: 26 };
  return StyleSheet.create({
    container: { flex: 1 },
    content: { padding: 24, paddingBottom: 48 },
    hero: {},
    heroIcon: { fontSize: 52, marginBottom: 12 },
    heroTitle: { fontSize: fs.xxl, fontFamily: typography.fontFamily.bold, marginBottom: 6 },
    heroSubtitle: { fontSize: fs.sm, fontFamily: typography.fontFamily.regular, lineHeight: 22 },
    sectionLabel: { fontSize: fs.sm, fontFamily: typography.fontFamily.medium, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20,
      borderRadius: 18,
      borderLeftWidth: 6,
      marginBottom: 12,
    },
    iconWrap: {
      width: 52,
      height: 52,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 16,
    },
    icon: { fontSize: 26 },
    textWrap: { flex: 1 },
    label: { fontSize: fs.lg, fontFamily: typography.fontFamily.bold },
    desc: { fontSize: fs.sm - 1, marginTop: 4, fontFamily: typography.fontFamily.regular },
    playBadge: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
    },
    playIcon: { fontSize: 18 },
    stopBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 14, borderWidth: 2, marginBottom: 20 },
    stopBtnIcon: { fontSize: 18, marginRight: 8 },
    stopBtnText: { fontSize: fs.md, fontFamily: typography.fontFamily.semiBold },
    hint: { fontSize: fs.sm - 1, fontFamily: typography.fontFamily.regular, textAlign: 'center', marginTop: 24 },
  });
}
