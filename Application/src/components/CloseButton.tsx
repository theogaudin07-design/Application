/**
 * Bouton Fermer avec grande zone tactile - compatible Dynamic Island
 * Zone de toucher minimum 56x56 + hitSlop pour faciliter l'accès
 */
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

interface CloseButtonProps {
  onPress: () => void;
  color: string;
  /** Texte affiché (défaut: "✕ Fermer") */
  label?: string;
}

const HIT_SLOP = { top: 28, bottom: 28, left: 28, right: 28 };
const MIN_TOUCH_SIZE = 56;

export function CloseButton({ onPress, color, label = '✕ Fermer' }: CloseButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.wrapper}
      hitSlop={HIT_SLOP}
      activeOpacity={0.6}
    >
      <View style={[styles.inner, { minHeight: MIN_TOUCH_SIZE, minWidth: 120 }]}>
        <Text style={[styles.text, { color }]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  inner: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  text: {
    fontSize: 17,
    fontWeight: '600',
  },
});
