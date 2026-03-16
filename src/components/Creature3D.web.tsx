/**
 * Créature - version web sans reanimated (évite les crashs)
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface Creature3DProps {
  level: number;
  emojiFallback?: string;
  style?: object;
  selectedLineId?: string;
}

export function Creature3D({ level, emojiFallback = '🐣', style }: Creature3DProps) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.08,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <View style={[styles.container, styles.fallback, style]}>
      <Animated.View style={[styles.emojiWrap, { transform: [{ scale }] }]}>
        <Text style={styles.emoji}>{emojiFallback}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignSelf: 'center',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  fallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiWrap: { justifyContent: 'center', alignItems: 'center' },
  emoji: { fontSize: 80 },
});
