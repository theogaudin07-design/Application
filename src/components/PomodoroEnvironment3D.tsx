/**
 * Environnement Pomodoro - emoji (3D retiré, à réintégrer plus tard avec des pros)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PomodoroEnvironment3DProps {
  /** Nombre de sessions Pomodoro complétées - débloque des éléments */
  sessionsCompleted: number;
  /** Phase actuelle pour l'ambiance */
  phase?: 'work' | 'break';
  style?: object;
}

export function PomodoroEnvironment3D({
  sessionsCompleted = 0,
  phase = 'work',
  style,
}: PomodoroEnvironment3DProps) {
  return (
    <View style={[styles.fallback, style]}>
      <Text style={styles.emoji}>🌲</Text>
      <Text style={styles.fallbackText}>Environnement paisible</Text>
      <Text style={styles.fallbackHint}>{sessionsCompleted} session(s) complétée(s)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    height: 120,
    borderRadius: 16,
    backgroundColor: '#dcfce7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 48 },
  fallbackText: { fontSize: 14, color: '#166534', marginTop: 8 },
  fallbackHint: { fontSize: 12, color: '#4ade80', marginTop: 4 },
});
