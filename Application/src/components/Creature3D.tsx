/**
 * Créature - Animation premium (respiration, flottement, feed, level up)
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';

function AnimatedCreatureEmoji({
  emoji,
  celebrateFeed,
  celebrateLevelUp,
}: {
  emoji: string;
  celebrateFeed?: boolean;
  celebrateLevelUp?: boolean;
}) {
  const scale = useSharedValue(1);
  const breathe = useSharedValue(0);
  const float = useSharedValue(0);
  const rotate = useSharedValue(0);

  // Respiration douce (1.02 → 1.08) + flottement vertical + micro-rotation
  useEffect(() => {
    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    float.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    rotate.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 4000 }),
        withTiming(0, { duration: 4000 })
      ),
      -1,
      true
    );
  }, []);

  useEffect(() => {
    if (celebrateFeed) {
      scale.value = withSequence(
        withSpring(1.4, { damping: 6, stiffness: 180 }),
        withSpring(1.15, { damping: 12 }),
        withTiming(1, { duration: 250, easing: Easing.out(Easing.ease) })
      );
    }
  }, [celebrateFeed]);

  useEffect(() => {
    if (celebrateLevelUp) {
      scale.value = withSequence(
        withTiming(1.5, { duration: 120, easing: Easing.out(Easing.cubic) }),
        withSpring(1.2, { damping: 10, stiffness: 150 }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) })
      );
    }
  }, [celebrateLevelUp]);

  const animatedStyle = useAnimatedStyle(() => {
    const breathScale = interpolate(breathe.value, [0, 1], [1.02, 1.08]);
    const floatY = interpolate(float.value, [0, 1], [0, -6]);
    const rotZ = interpolate(rotate.value, [0, 1], [-2, 2]);
    const s = celebrateFeed || celebrateLevelUp ? scale.value : breathScale;
    return {
      transform: [
        { scale: s },
        { translateY: floatY },
        { rotate: `${rotZ}deg` },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.emojiWrap,
        animatedStyle,
        Platform.OS === 'ios' && {
          shadowColor: '#6366F1',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 16,
        },
        Platform.OS === 'android' && { elevation: 6 },
      ]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
    </Animated.View>
  );
}

interface Creature3DProps {
  level: number;
  emojiFallback?: string;
  style?: object;
  selectedLineId?: string;
  celebrateFeed?: boolean;
  celebrateLevelUp?: boolean;
}

export function Creature3D({
  level,
  emojiFallback = '🐣',
  style,
  celebrateFeed,
  celebrateLevelUp,
}: Creature3DProps) {
  return (
    <View style={[styles.container, styles.fallback, style]}>
      <AnimatedCreatureEmoji
        emoji={emojiFallback}
        celebrateFeed={celebrateFeed}
        celebrateLevelUp={celebrateLevelUp}
      />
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
