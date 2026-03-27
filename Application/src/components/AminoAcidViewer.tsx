/**
 * Visualiseur d'acide aminé - 3 modes : développée, semi-développée, 3D
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { AminoAcid3DScene } from './AminoAcid3DScene';
import type { AminoAcidStructure } from '../data/aminoAcidStructures';

type ViewMode = 'developpee' | 'semi' | '3d';

interface AminoAcidViewerProps {
  aminoAcid: AminoAcidStructure;
  style?: object;
}

export function AminoAcidViewer({ aminoAcid, style }: AminoAcidViewerProps) {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [mode, setMode] = useState<ViewMode>('semi');

  return (
    <View style={[styles.container, style]}>
      <View style={styles.modeTabs}>
        {(['semi', 'developpee', '3d'] as const).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.tab, mode === m && styles.tabActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.tabText, mode === m && styles.tabTextActive]}>
              {m === 'semi' ? 'Semi-dév.' : m === 'developpee' ? 'Développée' : '3D'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.content}>
        {mode === 'semi' && (
          <View style={styles.formulaBox}>
            <Text style={[styles.formulaLabel, { color: theme.colors.textSecondary }]}>
              Formule semi-développée
            </Text>
            <Text style={[styles.formula, { color: theme.colors.text }]}>
              {aminoAcid.formulaSemi}
            </Text>
            <Text style={[styles.rGroup, { color: theme.colors.primary }]}>
              R = {aminoAcid.rGroup}
            </Text>
          </View>
        )}

        {mode === 'developpee' && (
          <DeveloppeeView aminoAcid={aminoAcid} theme={theme} />
        )}

        {mode === '3d' && (
          <View3DMode aminoAcid={aminoAcid} theme={theme} />
        )}
      </View>
    </View>
  );
}

function DeveloppeeView({ aminoAcid, theme }: { aminoAcid: AminoAcidStructure; theme: { colors: Record<string, string> } }) {
  const isDark = theme.colors.background?.startsWith('#0') ?? false;
  const c = isDark ? '#fff' : '#1e293b';
  const n = '#3b82f6';
  const o = '#ef4444';
  const h = '#94a3b8';
  const r = aminoAcid.rColor;

  return (
    <View style={[styles.developpee, { backgroundColor: theme.colors.surface }]}>
      <Text style={[styles.developpeeLabel, { color: theme.colors.textSecondary }]}>
        Structure développée (schéma)
      </Text>
      <View style={styles.developpeeSvg}>
        {/* Squelette commun : H₂N-CH(R)-COOH */}
        <Text style={styles.developpeeText}>
          <Text style={{ color: h }}>H</Text>
          <Text style={{ color: h }}>₂</Text>
          <Text style={{ color: n }}>N</Text>
          <Text style={{ color: c }}>-CH</Text>
          <Text style={{ color: r }}>({aminoAcid.rGroup})</Text>
          <Text style={{ color: c }}>-C</Text>
          <Text style={{ color: o }}>O</Text>
          <Text style={{ color: h }}>OH</Text>
        </Text>
      </View>
      <Text style={[styles.skeletonNote, { color: theme.colors.textSecondary }]}>
        Squelette : H₂N-CH(R)-COOH • R = {aminoAcid.rGroup}
      </Text>
    </View>
  );
}

function View3DMode({ aminoAcid, theme }: { aminoAcid: AminoAcidStructure; theme: { colors: Record<string, string> } }) {
  const isWeb = Platform.OS === 'web';

  if (!isWeb) {
    return (
      <View style={[styles.fallback3d, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.fallback3dText, { color: theme.colors.textSecondary }]}>
          Mode 3D disponible sur le web
        </Text>
        <Text style={[styles.formula, { color: theme.colors.text }]}>
          {aminoAcid.formulaSemi}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container3d, { backgroundColor: theme.colors.surface }]}>
      <AminoAcid3DScene aminoAcid={aminoAcid} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: 16, overflow: 'hidden' },
  modeTabs: { flexDirection: 'row', padding: 8, gap: 8 },
  tab: {
    flex: 1,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  tabActive: { backgroundColor: '#6366F1' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  tabTextActive: { color: '#fff' },
  content: { padding: 16, minHeight: 180 },
  formulaBox: { alignItems: 'center' },
  formulaLabel: { fontSize: 12, marginBottom: 8 },
  formula: { fontSize: 18, fontWeight: '600', fontFamily: 'monospace' },
  rGroup: { fontSize: 16, marginTop: 12, fontWeight: '600' },
  developpee: { padding: 16, borderRadius: 12 },
  developpeeLabel: { fontSize: 12, marginBottom: 12 },
  developpeeSvg: { padding: 24, alignItems: 'center' },
  developpeeText: { fontSize: 20, fontWeight: '500' },
  skeletonNote: { fontSize: 12, marginTop: 16, textAlign: 'center' },
  fallback3d: { padding: 24, alignItems: 'center' },
  fallback3dText: { fontSize: 14, marginBottom: 12 },
  container3d: { borderRadius: 12, overflow: 'hidden' },
  canvasWrap: { width: '100%', height: 200 },
  canvas: { flex: 1, width: '100%', height: 200 },
});

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    container: { borderRadius: 16, overflow: 'hidden' },
    modeTabs: { flexDirection: 'row', padding: 8, gap: 8 },
    tab: {
      flex: 1,
      padding: 10,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: theme.colors.surfaceMuted,
    },
    tabActive: { backgroundColor: theme.colors.primary },
    tabText: { fontSize: 13, fontWeight: '600', color: theme.colors.textSecondary },
    tabTextActive: { color: theme.colors.buttonText },
    content: { padding: 16, minHeight: 180 },
    formulaBox: { alignItems: 'center' },
    formulaLabel: { fontSize: 12, marginBottom: 8 },
    formula: { fontSize: 18, fontWeight: '600', fontFamily: 'monospace' },
    rGroup: { fontSize: 16, marginTop: 12, fontWeight: '600' },
    developpee: { padding: 16, borderRadius: 12 },
    developpeeLabel: { fontSize: 12, marginBottom: 12 },
    developpeeSvg: { padding: 24, alignItems: 'center' },
    developpeeText: { fontSize: 20, fontWeight: '500' },
    skeletonNote: { fontSize: 12, marginTop: 16, textAlign: 'center' },
    fallback3d: { padding: 24, alignItems: 'center' },
    fallback3dText: { fontSize: 14, marginBottom: 12 },
    container3d: { borderRadius: 12, overflow: 'hidden' },
    canvasWrap: { width: '100%', height: 200 },
    canvas: { flex: 1, width: '100%', height: 200 },
  });
}
