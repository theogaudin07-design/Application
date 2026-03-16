/**
 * Créature - Emoji animé (3D désactivé sur web pour éviter les crashs)
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

function AnimatedCreatureEmoji({ emoji }: { emoji: string }) {
  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 800 }),
        withTiming(1, { duration: 800 })
      ),
      -1,
      true
    );
  }, []);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.emojiWrap, animatedStyle]}>
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
}

interface Creature3DProps {
  level: number;
  emojiFallback?: string;
  style?: object;
  selectedLineId?: string; // conservé pour compatibilité, non utilisé (avatars 3D personnalisés retirés)
}

export function Creature3D({ level, emojiFallback = '🐣', style }: Creature3DProps) {
  // Emoji animé (3D désactivé sur web pour éviter les crashs)
  return (
    <View style={[styles.container, styles.fallback, style]}>
      <AnimatedCreatureEmoji emoji={emojiFallback} />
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
