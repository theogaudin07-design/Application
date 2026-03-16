import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  color: string;
  size: number;
  style?: StyleProp<ViewStyle>;
  isGhost?: boolean;
}

export const BlockRenderer = ({ color, size, style, isGhost = false }: Props) => {
  // Version stable, compatible Expo Go :
  // - blocs vectoriels (pas d'image)
  // - ombre + dégradé pour un rendu propre sur tous les écrans

  if (isGhost) {
    return (
      <View
        style={[
          styles.ghost,
          { width: size, height: size, borderColor: color },
          style,
        ]}
      />
    );
  }

  const radius = 6;

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <View style={[styles.block, { backgroundColor: color, borderRadius: radius }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.3)', 'transparent', 'rgba(0,0,0,0.12)']}
          style={[styles.innerGradient, { borderRadius: radius }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 1, // petit espace entre les cases
  },
  block: {
    flex: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  innerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  ghost: {
    borderRadius: 6,
    borderWidth: 2,
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
});
