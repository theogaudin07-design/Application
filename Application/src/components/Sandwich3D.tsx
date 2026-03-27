/**
 * Sandwich - Emoji (3D désactivé sur web pour éviter les crashs)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Sandwich3DProps {
  size?: number;
  style?: object;
}

export function Sandwich3D({ size = 120, style }: Sandwich3DProps) {
  return (
    <View style={[styles.fallback, { width: size, height: size }, style]}>
      <Text style={[styles.emoji, { fontSize: size * 0.6 }]}>🥪</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {},
});
