/**
 * Pièce d'or - affichage monétaire style coin
 */
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { typography } from '../theme/typography';

interface GoldCoinProps {
  amount: number;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

const SIZES = {
  sm: { coin: 32, fontSize: 12 },
  md: { coin: 44, fontSize: 16 },
  lg: { coin: 56, fontSize: 20 },
};

export function GoldCoin({ amount, size = 'md', style }: GoldCoinProps) {
  const { coin: coinSize, fontSize } = SIZES[size];

  return (
    <View style={[styles.wrapper, { width: coinSize, height: coinSize }, style]}>
      <LinearGradient
        colors={['#F5D547', '#E8B923', '#C9A227', '#B8860B']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={[
          styles.coin,
          {
            width: coinSize,
            height: coinSize,
            borderRadius: coinSize / 2,
          },
        ]}
      >
        <View style={[styles.inner, { width: coinSize - 6, height: coinSize - 6, borderRadius: (coinSize - 6) / 2 }]}>
          <LinearGradient
            colors={['#FFE55C', '#F5D547', '#D4A017']}
            start={{ x: 0.3, y: 0.3 }}
            end={{ x: 0.7, y: 0.7 }}
            style={[styles.innerFill, { borderRadius: (coinSize - 6) / 2 }]}
          >
            <Text style={[styles.amount, { fontSize }]} numberOfLines={1}>
              {amount >= 1000 ? `${(amount / 1000).toFixed(1)}k` : amount}
            </Text>
          </LinearGradient>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coin: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(184, 134, 11, 0.5)',
    shadowColor: '#B8860B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 6,
  },
  inner: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerFill: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontFamily: typography.fontFamily.bold,
    color: '#5D4E37',
    textShadowColor: 'rgba(255,255,255,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
});
