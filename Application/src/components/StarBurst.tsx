/**
 * Étoiles / particules dorées - succès, maîtrise, niveau
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const STARS = ['★', '✦', '✧', '☆', '⭐'];
const COLORS = ['#FBBF24', '#F59E0B', '#FCD34D', '#FDE68A', '#FEF3C7'];
const COUNT = 12;

interface StarBurstProps {
  visible: boolean;
  duration?: number;
  onComplete?: () => void;
}

export function StarBurst({ visible, duration = 1500, onComplete }: StarBurstProps) {
  const particles = useRef(
    Array.from({ length: COUNT }, (_, i) => ({
      char: STARS[i % STARS.length],
      color: COLORS[i % COLORS.length],
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      scale: new Animated.Value(0),
      opacity: new Animated.Value(1),
      angle: (i / COUNT) * Math.PI * 2 + Math.random() * 0.5,
      dist: 60 + Math.random() * 80,
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;
    particles.forEach((p) => {
      p.x.setValue(0);
      p.y.setValue(0);
      p.scale.setValue(0);
      p.opacity.setValue(1);
    });
    const anims = particles.map((p, i) => {
      const tx = Math.cos(p.angle) * p.dist;
      const ty = -80 - Math.random() * 60;
      return Animated.parallel([
        Animated.timing(p.x, {
          toValue: tx,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(p.y, {
          toValue: ty,
          duration,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(i * 40),
          Animated.timing(p.scale, {
            toValue: 1.2,
            duration: 120,
            useNativeDriver: true,
          }),
          Animated.timing(p.scale, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(duration * 0.5),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });
    Animated.parallel(anims).start(() => onComplete?.());
  }, [visible, duration]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.star,
            {
              color: p.color,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                { scale: p.scale },
              ],
              opacity: p.opacity,
            },
          ]}
        >
          {p.char}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: {
    position: 'absolute',
    left: SCREEN_WIDTH / 2 - 12,
    top: SCREEN_HEIGHT / 3 - 12,
    fontSize: 24,
    width: 24,
    height: 24,
    textAlign: 'center',
  },
});
