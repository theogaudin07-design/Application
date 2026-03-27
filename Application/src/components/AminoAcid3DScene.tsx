/**
 * Acide aminé - placeholder (3D retiré, à réintégrer plus tard avec des pros)
 */
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import type { AminoAcidStructure } from '../data/aminoAcidStructures';

interface AminoAcid3DSceneProps {
  aminoAcid: AminoAcidStructure;
}

export function AminoAcid3DScene({ aminoAcid }: AminoAcid3DSceneProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.fallbackText}>Mode 3D à venir</Text>
      <Text style={styles.formula}>{aminoAcid.formulaSemi}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', height: 200, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.03)', borderRadius: 12 },
  fallbackText: { fontSize: 14, color: '#64748b', marginBottom: 12 },
  formula: { fontSize: 16, fontWeight: '600', fontFamily: 'monospace', color: '#334155' },
});
