/**
 * Popup de célébration - badge, niveau, défi atteint
 * En haut à gauche, animation slide-in, barre qui se remplit en 3s, confettis, clic → Profil/Badges
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Platform } from 'react-native';
import { ConfettiBurst } from './ConfettiBurst';
import { StarBurst } from './StarBurst';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';

const DURATION_MS = 3000;
const BADGE_DURATION_MS = 2000; // Popup badge léger : plus court

interface CelebrationOverlayProps {
  visible: boolean;
  onClose: () => void;
  type: 'badge' | 'level' | 'daily';
  title: string;
  subtitle?: string;
  icon?: string;
}

export function CelebrationOverlay({ visible, onClose, type, title, subtitle, icon }: CelebrationOverlayProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(-80)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  const duration = type === 'badge' ? BADGE_DURATION_MS : DURATION_MS;
  useEffect(() => {
    if (visible) {
      scale.setValue(0);
      opacity.setValue(0);
      translateX.setValue(-80);
      progressWidth.setValue(0);
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 8, tension: 120 }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(translateX, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start();
      Animated.timing(progressWidth, {
        toValue: 1,
        duration,
        useNativeDriver: false,
      }).start(({ finished }) => finished && onClose());
    }
  }, [visible, onClose, type]);

  const handlePress = () => {
    onClose();
    if (type === 'badge') {
      try {
        navigation.navigate('Profil');
      } catch {}
    }
  };

  if (!visible) return null;

  const displayIcon = icon ?? (type === 'badge' ? '🏆' : type === 'level' ? '⬆️' : '🎉');

  const isBadge = type === 'badge';
  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="box-none">
      {!isBadge && (type === 'level' && <ConfettiBurst visible={visible} duration={2200} />)}
      {type === 'daily' && (
        <StarBurst visible={visible} duration={1800} />
      )}
      <TouchableOpacity
        activeOpacity={1}
        onPress={handlePress}
        style={[styles.popupWrap, { top: insets.top + 8 }]}
      >
        <Animated.View
          style={[
            styles.popup,
            isBadge && styles.popupCompact,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary,
              transform: [{ scale }, { translateX }],
              ...Platform.select({
                ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isBadge ? 0.1 : 0.2, shadowRadius: isBadge ? 6 : 12 },
                android: { elevation: isBadge ? 4 : 8 },
              }),
            },
          ]}
        >
          <Text style={[styles.icon, isBadge && styles.iconCompact]}>{displayIcon}</Text>
          <View style={styles.textCol}>
            <Text style={[styles.title, isBadge && styles.titleCompact, { color: theme.colors.text }]} numberOfLines={1}>{title}</Text>
            {subtitle && !isBadge && (
              <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]} numberOfLines={1}>{subtitle}</Text>
            )}
            {type === 'badge' && (
              <Text style={[styles.tapHint, { color: theme.colors.primary }]}>Appuie pour voir les badges</Text>
            )}
          </View>
          <View style={[styles.timerBar, { backgroundColor: theme.colors.surfaceMuted }]}>
            <Animated.View
              style={[
                styles.timerBarFill,
                {
                  backgroundColor: theme.colors.primary,
                  width: progressWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                },
              ]}
            />
          </View>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  popupWrap: {
    position: 'absolute',
    left: 12,
    alignSelf: 'flex-start',
  },
  popup: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 2,
    maxWidth: 300,
  },
  popupCompact: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 260,
  },
  iconCompact: { fontSize: 22 },
  titleCompact: { fontSize: 13 },
  textCol: { flex: 1, minWidth: 0 },
  icon: { fontSize: 28, marginRight: 10 },
  title: { fontSize: 15, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },
  tapHint: { fontSize: 10, marginTop: 4, fontWeight: '600' },
  timerBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, overflow: 'hidden' },
  timerBarFill: { height: '100%', borderRadius: 2 },
});
