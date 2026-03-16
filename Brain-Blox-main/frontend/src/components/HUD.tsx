import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withRepeat, 
    withSequence, 
    withTiming, 
    withSpring,
    ZoomIn
} from 'react-native-reanimated';
import { useGameStore } from '../store/gameStore';
import { useTheme } from '../theme/ThemeContext';

export const HUD = () => {
    const { score, streak, multiplier } = useGameStore();
    const { themeColors } = useTheme();
    
    const scale = useSharedValue(1);
    
    useEffect(() => {
        if (streak > 0) {
            const intensity = Math.min(1.2 + (streak * 0.02), 1.5);
            const duration = Math.max(500 - (streak * 10), 300);
            
            scale.value = withRepeat(
                withSequence(
                    withTiming(intensity, { duration: duration / 2 }),
                    withTiming(1, { duration: duration / 2 })
                ),
                -1,
                true
            );
        } else {
            scale.value = withSpring(1);
        }
    }, [streak]);

    const heartbeatStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }]
    }));

    return (
        <View style={styles.container}>
            {/* Score Section */}
            <View style={styles.scoreBlock}>
                <Text style={[styles.label, { color: themeColors.textSecondary }]}>SCORE</Text>
                <Animated.Text style={[styles.score, { color: themeColors.text }, heartbeatStyle]}>
                    {score}
                </Animated.Text>
            </View>

            {/* Streak Section */}
            {streak > 0 && (
                <Animated.View entering={ZoomIn} style={styles.streakContainer}>
                    <Text style={[styles.streakLabel, { color: themeColors.text }]}>
                        {streak} COMBOS
                    </Text>
                    <Animated.View style={[styles.streakBubble, { backgroundColor: themeColors.secondary }, heartbeatStyle]}>
                        <Text style={styles.streakText}>x{multiplier}</Text>
                    </Animated.View>
                </Animated.View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'column', 
        alignItems: 'flex-start',
        paddingHorizontal: 20,
        paddingTop: 10,
        zIndex: 1,
    },
    scoreBlock: {
        alignItems: 'flex-start',
        marginBottom: 5,
    },
    label: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    score: {
        fontSize: 36,
        fontWeight: '900',
        textShadowColor: 'rgba(0,0,0,0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    streakContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    streakLabel: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    streakBubble: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    streakText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    }
});
