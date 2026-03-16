import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useBlockBlastTheme } from '../themeAdapter';

export const GameBackground = ({ children }: { children: React.ReactNode }) => {
  const themeColors = useBlockBlastTheme();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={themeColors.background}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
});
