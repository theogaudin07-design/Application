/**
 * Bouton premium - haptique, animations, gradient CTA, design soigné
 */
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { hapticLight } from '../utils/haptics';
import { typography } from '../theme/typography';
import { gradients, radius, spacing } from '../theme/designTokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}: ButtonProps) {
  const { theme } = useTheme();
  const colors = theme.colors;

  const getBackgroundColor = (): string => {
    if (disabled) return colors.surfaceMuted;
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'outline':
      case 'ghost':
        return 'transparent';
      default:
        return colors.primary;
    }
  };

  const getTextColor = (): string => {
    if (disabled) return colors.textMuted;
    switch (variant) {
      case 'primary':
      case 'secondary':
        return colors.buttonText;
      case 'outline':
      case 'ghost':
        return colors.primary;
      default:
        return colors.buttonText;
    }
  };

  const getBorderStyle = () => {
    if (variant === 'outline') {
      return { borderWidth: 2, borderColor: colors.primary };
    }
    return {};
  };

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!disabled && !loading) scale.value = withSpring(0.97, { damping: 15 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1);
  };
  const handlePress = () => {
    if (!disabled && !loading) hapticLight();
    onPress();
  };

  const useGradient = variant === 'primary' && !disabled && !loading;
  const content = loading ? (
    <ActivityIndicator color={getTextColor()} />
  ) : (
    <Text style={[styles.text, { color: getTextColor() }, textStyle]}>{title}</Text>
  );

  return (
    <Animated.View style={[animatedStyle, style]}>
      <TouchableOpacity
        style={[
          styles.button,
          useGradient ? { backgroundColor: colors.primary } : { backgroundColor: getBackgroundColor(), ...getBorderStyle() },
        ]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        activeOpacity={1}
      >
        {useGradient ? (
          <>
            <LinearGradient
              colors={gradients.primary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, { borderRadius: radius.md }]}
            />
            <View style={styles.buttonContent}>{content}</View>
          </>
        ) : (
          content
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    overflow: 'hidden',
  },
  buttonContent: { alignItems: 'center', justifyContent: 'center' },
  text: {
    fontSize: 16,
    fontFamily: typography.fontFamily.semiBold,
  },
});
