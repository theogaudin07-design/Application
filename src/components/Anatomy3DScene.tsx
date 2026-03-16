/**
 * Anatomie - placeholder (3D retiré, à réintégrer plus tard avec des pros)
 */
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import type { AnatomyRegion, AnatomyStructure } from '../data/anatomyRegions';

interface Anatomy3DSceneProps {
  region: AnatomyRegion;
  discoveredIds: string[];
  onDiscover: (structureId: string) => void;
  selectedStructure: AnatomyStructure | null;
  onSelectStructure: (s: AnatomyStructure | null) => void;
}

export function Anatomy3DScene(_props: Anatomy3DSceneProps) {
  return (
    <View style={[styles.wrap, styles.fallback]}>
      <Text style={styles.fallbackText}>🦴 Anatomie</Text>
      <Text style={styles.fallbackSub}>
        Explore les régions ci-dessous pour découvrir les structures
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', height: 300, borderRadius: 20, overflow: 'hidden' },
  fallback: { backgroundColor: 'rgba(15,23,42,0.9)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  fallbackText: { fontSize: 18, fontWeight: '600', color: '#94a3b8' },
  fallbackSub: { fontSize: 14, color: '#64748b', marginTop: 8 },
});
