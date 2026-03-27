/**
 * Confettis / particules - succès, badges, niveau
 * Animation légère sans dépendance native
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLORS = ['#6366F1', '#8B5CF6', '#F59E0B', '#10B981', '#EC4899', '#3B82F6'];
const PARTICLE_COUNT = 40;

interface ConfettiBurstProps {
  visible: boolean;
  onComplete?: () => void;
  duration?: number;
}

export function ConfettiBurst({ visible, onComplete, duration = 2500 }: ConfettiBurstProps) {
  const particles = useRef(
    Array.from({ length: PARTICLE_COUNT }, () => ({
      x: new Animated.Value(SCREEN_WIDTH / 2 - 10),
      y: new Animated.Value(200),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(1),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: 6 + Math.random() * 6,
      angle: Math.random() * 360,
      dist: 80 + Math.random() * 120,
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;
    particles.forEach((p) => {
      p.x.setValue(SCREEN_WIDTH / 2 - 10);
      p.y.setValue(200);
      p.rotate.setValue(0);
      p.opacity.setValue(1);
    });
    const animations = particles.map((p, i) => {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + Math.random() * 0.5;
      const tx = Math.cos(angle) * p.dist;
      const ty = -150 - Math.random() * 100;
      return Animated.parallel([
        Animated.timing(p.x, {
          toValue: SCREEN_WIDTH / 2 + tx,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(p.y, {
          toValue: 200 + ty,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(p.rotate, {
          toValue: 1,
          duration,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(duration * 0.6),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });
    Animated.parallel(animations).start(() => onComplete?.());
  }, [visible, duration]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.particle,
            {
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                {
                  rotate: p.rotate.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
              opacity: p.opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    left: -10,
    top: -10,
    borderRadius: 2,
  },
});
