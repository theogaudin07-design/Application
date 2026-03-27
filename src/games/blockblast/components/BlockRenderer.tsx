import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  color: string;
  size: number;
  style?: StyleProp<ViewStyle>;
  isGhost?: boolean;
}

export const BlockRenderer = ({ color, size, style, isGhost = false }: Props) => {
  const radius = Math.max(4, size * 0.2);
  const padding = Math.max(1, size * 0.03);

  if (isGhost) {
    return (
      <View
        style={[
          styles.ghost,
          {
            width: size,
            height: size,
            borderColor: color,
            borderRadius: radius,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size, padding }, style]}>
      <View
        style={[
          styles.block,
          {
            backgroundColor: color,
            borderRadius: radius,
            ...Platform.select({
              ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.35,
                shadowRadius: 4,
              },
              android: { elevation: 6 },
            }),
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(255,255,255,0.45)',
            'rgba(255,255,255,0.1)',
            'transparent',
            'rgba(0,0,0,0.15)',
          ]}
          locations={[0, 0.3, 0.5, 1]}
          style={[styles.innerGradient, { borderRadius: radius }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
  block: {
    flex: 1,
    overflow: 'hidden',
  },
  innerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  ghost: {
    borderWidth: 2,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
});
