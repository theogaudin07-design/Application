/**
 * Pomodoro - Timer zen avec durées personnalisables
 * Ambiance apaisante, environnement 3D évolutif, lecteur audio intégré
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useFocusEffect } from '@react-navigation/native';
import { useAmbientSound } from '../contexts/AmbientSoundContext';
import { Button } from '../components/Button';
import { PomodoroEnvironment3D } from '../components/PomodoroEnvironment3D';
import { addStudyMinutes, addSandwich, addPomodoroSession, getCreatureStats } from '../services/creatureStats';
import { loadPomodoroConfig, savePomodoroConfig, type PomodoroConfig } from '../services/pomodoroConfig';
import { typography } from '../theme/typography';
import { AMBIENT_SOUNDS, NO_SOUND_ID } from '../data/ambientSounds';

const { width } = Dimensions.get('window');

type Phase = 'work' | 'break';

const PRESETS = [
  { work: 25, break: 5, label: 'Classique' },
  { work: 45, break: 10, label: 'Deep work' },
  { work: 15, break: 3, label: 'Sprint court' },
  { work: 50, break: 10, label: 'Ultra focus' },
];

export function PomodoroScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { playSound, stopSound, toggleSound, playingSoundId, isPaused } = useAmbientSound();
  const styles = createStyles(theme);

  const [config, setConfig] = useState<PomodoroConfig | null>(null);
  const [phase, setPhase] = useState<Phase>('work');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroSessions, setPomodoroSessions] = useState(0);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadConfig = useCallback(async () => {
    const c = await loadPomodoroConfig();
    setConfig(c);
    setSecondsLeft((prev) => {
      const total = phase === 'work' ? c.workMinutes * 60 : c.shortBreakMinutes * 60;
      return Math.min(prev, total);
    });
  }, [phase]);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadSessions = useCallback(() => {
    getCreatureStats().then((s) => setPomodoroSessions(s.pomodoroSessions ?? 0));
  }, []);
  useFocusEffect(loadSessions);

  const workSeconds = (config?.workMinutes ?? 25) * 60;
  const breakSeconds = (config?.shortBreakMinutes ?? 5) * 60;
  const totalSeconds = phase === 'work' ? workSeconds : breakSeconds;
  const progress = 1 - secondsLeft / totalSeconds;

  const handleSelectTrack = useCallback(async (soundId: string) => {
    if (!config) return;
    const c = { ...config, ambientSoundId: soundId };
    await savePomodoroConfig(c);
    setConfig(c);
    if (soundId === NO_SOUND_ID) {
      stopSound();
    } else {
      playSound(soundId);
    }
  }, [config, stopSound, playSound]);

  const handlePlayPause = useCallback(() => {
    if (!config?.ambientSoundId) return;
    toggleSound(config.ambientSoundId);
  }, [config?.ambientSoundId, toggleSound]);

  useEffect(() => {
    if (!config) return;
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setPhase((p) => {
              if (p === 'work') {
                addStudyMinutes(config.workMinutes).catch(() => {});
                addSandwich(1).catch(() => {});
                addPomodoroSession().catch(() => {});
              }
              return p === 'work' ? 'break' : 'work';
            });
            return phase === 'work' ? breakSeconds : workSeconds;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, phase, config, workSeconds, breakSeconds]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const reset = () => {
    if (!config) return;
    setIsRunning(false);
    setPhase('work');
    setSecondsLeft(config.workMinutes * 60);
  };

  const switchPhase = () => {
    if (!config) return;
    setIsRunning(false);
    const nextPhase = phase === 'work' ? 'break' : 'work';
    setPhase(nextPhase);
    setSecondsLeft(nextPhase === 'work' ? config.workMinutes * 60 : config.shortBreakMinutes * 60);
  };

  const applyPreset = async (preset: (typeof PRESETS)[0]) => {
    const c: PomodoroConfig = {
      workMinutes: preset.work,
      shortBreakMinutes: preset.break,
      longBreakMinutes: 15,
      ambientSoundId: config?.ambientSoundId ?? '',
    };
    await savePomodoroConfig(c);
    setConfig(c);
    setPhase('work');
    setSecondsLeft(preset.work * 60);
    setShowConfigModal(false);
  };

  if (!config) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.loading, { color: theme.colors.textSecondary }]}>Chargement…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PomodoroEnvironment3D
        sessionsCompleted={pomodoroSessions}
        phase={phase}
        style={styles.environment}
      />
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: theme.colors.text }]}>🍅 Pomodoro</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {phase === 'work' ? t.pomodoro.focus : t.pomodoro.break} — {phase === 'work' ? config.workMinutes : config.shortBreakMinutes} min
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.configBtn, { backgroundColor: theme.colors.surfaceMuted }]}
          onPress={() => setShowConfigModal(true)}
        >
          <Text style={[styles.configBtnText, { color: theme.colors.primary }]}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.audioPlayer, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.audioLabel, { color: theme.colors.textSecondary }]}>{t.pomodoro.soundTrack}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trackRow}>
          <TouchableOpacity
            style={[
              styles.trackChip,
              { backgroundColor: !config.ambientSoundId ? theme.colors.primary + '25' : theme.colors.surfaceMuted },
              !config.ambientSoundId && { borderColor: theme.colors.primary },
            ]}
            onPress={() => handleSelectTrack(NO_SOUND_ID)}
          >
            <Text style={styles.trackIcon}>🔇</Text>
            <Text style={[styles.trackLabel, { color: theme.colors.text }]}>{t.sounds.none}</Text>
          </TouchableOpacity>
          {AMBIENT_SOUNDS.map((s) => {
            const isSelected = config.ambientSoundId === s.id;
            const label = (t.sounds as Record<string, string>)[s.id] ?? s.label;
            return (
              <TouchableOpacity
                key={s.id}
                style={[
                  styles.trackChip,
                  { backgroundColor: isSelected ? theme.colors.primary + '25' : theme.colors.surfaceMuted },
                  isSelected && { borderColor: theme.colors.primary },
                ]}
                onPress={() => handleSelectTrack(s.id)}
              >
                <Text style={styles.trackIcon}>{s.icon}</Text>
                <Text style={[styles.trackLabel, { color: theme.colors.text }]} numberOfLines={1}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        {config.ambientSoundId && (
          <TouchableOpacity
            style={[styles.playPauseBtn, { backgroundColor: theme.colors.primary }]}
            onPress={handlePlayPause}
          >
            <Text style={styles.playPauseIcon}>{playingSoundId === config.ambientSoundId && !isPaused ? '⏸' : '▶'}</Text>
            <Text style={[styles.playPauseText, { color: theme.colors.buttonText ?? '#fff' }]}>
              {playingSoundId === config.ambientSoundId && !isPaused ? t.pomodoro.pause : t.pomodoro.play}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.timerContainer}>
        <View style={[styles.progressRing, { borderColor: theme.colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress * 100}%`,
                backgroundColor: phase === 'work' ? theme.colors.primary : theme.colors.secondary,
              },
            ]}
          />
          <Text style={[styles.timerText, { color: theme.colors.text }]}>{formatTime(secondsLeft)}</Text>
        </View>

        <View style={styles.controls}>
          <Button
            title={isRunning ? 'Pause' : 'Démarrer'}
            onPress={() => setIsRunning(!isRunning)}
            variant="primary"
            style={styles.controlBtn}
          />
          <Button title="Réinitialiser" onPress={reset} variant="secondary" style={styles.controlBtn} />
          <Button title={phase === 'work' ? '→ Pause' : '→ Focus'} onPress={switchPhase} variant="outline" style={styles.controlBtn} />
        </View>
      </View>

      <Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
        {phase === 'work'
          ? 'Concentre-toi sur une tâche sans interruption'
          : "Détends-toi, lève-toi, bois de l'eau"}
      </Text>
      {pomodoroSessions < 5 && (
        <Text style={[styles.evolveHint, { color: theme.colors.textMuted }]}>
          Complète des sessions pour faire évoluer ton environnement
        </Text>
      )}

      <PomodoroConfigModal
        visible={showConfigModal}
        config={config}
        presets={PRESETS}
        onClose={() => setShowConfigModal(false)}
        onApplyPreset={applyPreset}
        onSave={async (c) => {
          await savePomodoroConfig(c);
          setConfig(c);
          setPhase('work');
          setSecondsLeft(c.workMinutes * 60);
          setShowConfigModal(false);
        }}
        theme={theme}
      />
    </ScrollView>
  );
}

interface ConfigModalProps {
  visible: boolean;
  config: PomodoroConfig;
  presets: typeof PRESETS;
  onClose: () => void;
  onApplyPreset: (p: (typeof PRESETS)[0]) => void;
  onSave: (c: PomodoroConfig) => void;
  theme: ReturnType<typeof useTheme>['theme'];
}

function PomodoroConfigModal({ visible, config, presets, onClose, onApplyPreset, onSave, theme }: ConfigModalProps) {
  const styles = createStyles(theme);
  const [work, setWork] = useState(String(config.workMinutes));
  const [breakMin, setBreakMin] = useState(String(config.shortBreakMinutes));

  useEffect(() => {
    if (visible) {
      setWork(String(config.workMinutes));
      setBreakMin(String(config.shortBreakMinutes));
    }
  }, [visible, config]);

  const handleSave = () => {
    const w = Math.max(5, Math.min(60, parseInt(work, 10) || 25));
    const b = Math.max(1, Math.min(30, parseInt(breakMin, 10) || 5));
    onSave({ ...config, workMinutes: w, shortBreakMinutes: b, ambientSoundId: config.ambientSoundId ?? '' });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalBox, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Durées Pomodoro</Text>
          <Text style={[styles.modalHint, { color: theme.colors.textSecondary }]}>Choisis un préréglage ou personnalise</Text>

          <View style={styles.presetsRow}>
            {presets.map((p) => (
              <TouchableOpacity
                key={p.label}
                style={[styles.presetBtn, { backgroundColor: theme.colors.surfaceMuted }]}
                onPress={() => onApplyPreset(p)}
              >
                <Text style={[styles.presetLabel, { color: theme.colors.text }]}>{p.label}</Text>
                <Text style={[styles.presetValue, { color: theme.colors.primary }]}>{p.work}/{p.break} min</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Travail (min)</Text>
          <TextInput
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
            value={work}
            onChangeText={setWork}
            keyboardType="number-pad"
            placeholder="25"
          />
          <Text style={[styles.inputLabel, { color: theme.colors.text }]}>Pause courte (min)</Text>
          <TextInput
            style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.border }]}
            value={breakMin}
            onChangeText={setBreakMin}
            keyboardType="number-pad"
            placeholder="5"
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: theme.colors.textSecondary }}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
              <Text style={[styles.saveBtnText, { color: theme.colors.buttonText }]}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: { colors: Record<string, string>; fontFamily?: { bold: string; regular: string } }) {
  const f = theme.fontFamily;
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    content: { padding: 24, paddingBottom: 48 },
    centered: { justifyContent: 'center', alignItems: 'center' },
    loading: { fontSize: 16 },
    environment: { marginBottom: 24 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
    title: { fontSize: 26, fontFamily: f?.bold },
    subtitle: { fontSize: 16, fontFamily: f?.regular, marginTop: 4 },
    configBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
    audioPlayer: { borderRadius: 16, padding: 16, marginBottom: 24 },
    audioLabel: { fontSize: 12, fontFamily: typography.fontFamily.medium, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    trackRow: { flexDirection: 'row', gap: 10, paddingBottom: 12 },
    trackChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
    trackIcon: { fontSize: 18, marginRight: 6 },
    trackLabel: { fontSize: 14, fontFamily: typography.fontFamily.medium, maxWidth: 70 },
    playPauseBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 8 },
    playPauseIcon: { fontSize: 18 },
    playPauseText: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
    configBtnText: { fontSize: 22 },
    timerContainer: { alignItems: 'center', marginBottom: 32 },
    progressRing: {
      width: width * 0.5,
      height: width * 0.5,
      borderRadius: width * 0.25,
      borderWidth: 8,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginBottom: 24,
    },
    progressFill: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      borderRadius: width * 0.25,
    },
    timerText: { fontSize: 42, fontFamily: typography.fontFamily.bold },
    controls: { gap: 12, width: '100%', maxWidth: 200 },
    controlBtn: { marginBottom: 8 },
    hint: { fontSize: 14, fontFamily: f?.regular, textAlign: 'center', fontStyle: 'italic' },
    evolveHint: { fontSize: 12, fontFamily: f?.regular, textAlign: 'center', marginTop: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
    modalTitle: { fontSize: 20, fontFamily: typography.fontFamily.bold, marginBottom: 8 },
    modalHint: { fontSize: 14, fontFamily: typography.fontFamily.regular, marginBottom: 20 },
    presetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    presetBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
    presetLabel: { fontSize: 14, fontFamily: typography.fontFamily.semiBold },
    presetValue: { fontSize: 12, fontFamily: typography.fontFamily.regular, marginTop: 2 },
    inputLabel: { fontSize: 14, fontFamily: typography.fontFamily.semiBold, marginBottom: 8 },
    input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 16 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    saveBtn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 12 },
    saveBtnText: { fontSize: 16, fontFamily: typography.fontFamily.semiBold },
  });
}
