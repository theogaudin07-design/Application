/**
 * Carte flashcard avec animation de retournement 3D
 */
import React from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { hapticSelection } from '../utils/haptics';

const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(width - 48, 340);
const CARD_HEIGHT = 260;

interface FlashcardFlipCardProps {
  front: string;
  back: string;
  /** Exemple concret pour la concrétisation (ancrage mémoriel) */
  example?: string;
  isFlipped: boolean;
  onFlip: () => void;
}

export const FlashcardFlipCard = React.memo(function FlashcardFlipCard({ front, back, example, isFlipped, onFlip }: FlashcardFlipCardProps) {
  const { theme } = useTheme();
  const rotate = useSharedValue(0);

  React.useEffect(() => {
    rotate.value = withSpring(isFlipped ? 1 : 0, {
      damping: 18,
      stiffness: 120,
    });
  }, [isFlipped]);

  const frontAnimated = useAnimatedStyle(() => {
    const rotateY = interpolate(rotate.value, [0, 1], [0, 180]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
    };
  });

  const backAnimated = useAnimatedStyle(() => {
    const rotateY = interpolate(rotate.value, [0, 1], [180, 360]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      backfaceVisibility: 'hidden' as const,
    };
  });

  const styles = createStyles(theme);

  const handleFlip = () => {
    hapticSelection();
    onFlip();
  };

  return (
    <Pressable onPress={handleFlip} style={styles.wrapper}>
      <View style={styles.cardContainer}>
        <Animated.View style={[styles.face, styles.faceFront, frontAnimated]}>
          <Text style={[styles.faceLabel, { color: theme.colors.textSecondary }]}>Question</Text>
          <View style={styles.faceContent}>
            <Text style={[styles.faceText, { color: theme.colors.text }]} numberOfLines={6}>
              {front}
            </Text>
          </View>
          <Text style={[styles.tapHint, { color: theme.colors.textSecondary }]}>
            Appuie pour retourner
          </Text>
        </Animated.View>
        <Animated.View style={[styles.face, styles.faceBack, backAnimated]}>
          <Text style={[styles.faceLabel, { color: theme.colors.textSecondary }]}>Réponse</Text>
          <View style={styles.faceContent}>
            <Text style={[styles.faceText, { color: theme.colors.text }]} numberOfLines={4}>
              {back}
            </Text>
            {example ? (
              <View style={[styles.exampleBox, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary + '40' }]}>
                <Text style={[styles.exampleLabel, { color: theme.colors.primary }]}>Exemple concret</Text>
                <Text style={[styles.exampleText, { color: theme.colors.text }]} numberOfLines={3}>
                  {example}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.tapHint, { color: theme.colors.textSecondary }]}>
            Appuie pour retourner
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
});

function createStyles(theme: { colors: Record<string, string> }) {
  return StyleSheet.create({
    wrapper: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      alignSelf: 'center',
      marginVertical: 8,
    },
    cardContainer: {
      width: '100%',
      height: '100%',
      position: 'relative',
    },
    face: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      borderRadius: 20,
      padding: 20,
      paddingTop: 44,
      paddingBottom: 40,
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 2,
      borderColor: theme.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 12,
    },
    faceFront: {
      backgroundColor: theme.colors.surface,
    },
    faceBack: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.primary,
    },
    faceLabel: {
      position: 'absolute',
      top: 16,
      left: 20,
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    faceContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
    },
    faceText: {
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
      lineHeight: 26,
      paddingHorizontal: 8,
    },
    exampleBox: {
      marginTop: 12,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1,
      width: '100%',
    },
    exampleLabel: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 4,
    },
    exampleText: {
      fontSize: 13,
      lineHeight: 18,
    },
    tapHint: {
      position: 'absolute',
      bottom: 16,
      fontSize: 12,
    },
  });
}
