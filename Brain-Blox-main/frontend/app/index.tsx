import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeInDown, useSharedValue, withRepeat, withTiming, useAnimatedStyle } from 'react-native-reanimated';
import { useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { GameBackground } from '../src/components/GameBackground';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

// Background Pattern
const StudyPattern = () => {
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {/* Scattered Icons */}
            <Ionicons name="book" size={40} color="rgba(255,255,255,0.03)" style={{ position: 'absolute', top: '10%', left: '10%' }} />
            <Ionicons name="flask" size={50} color="rgba(255,255,255,0.03)" style={{ position: 'absolute', top: '20%', right: '15%' }} />
            <Ionicons name="bulb" size={35} color="rgba(255,255,255,0.03)" style={{ position: 'absolute', bottom: '30%', left: '20%' }} />
            <Ionicons name="school" size={60} color="rgba(255,255,255,0.03)" style={{ position: 'absolute', bottom: '15%', right: '10%' }} />
            <Ionicons name="calculator" size={45} color="rgba(255,255,255,0.03)" style={{ position: 'absolute', top: '50%', left: '50%', transform: [{translateX: -22}, {translateY: -22}] }} />
        </View>
    )
}

export default function HomeScreen() {
  const router = useRouter();
  
  const glowScale = useSharedValue(1);

  useEffect(() => {
      glowScale.value = withRepeat(
          withTiming(1.1, { duration: 1500 }),
          -1,
          true
      );
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
      transform: [{ scale: glowScale.value }],
      opacity: 0.5,
  }));

  return (
    <GameBackground>
      <View style={styles.container}>
        <StatusBar style="light" />
        <StudyPattern />
        
        <Animated.View entering={FadeInDown.delay(200)} style={styles.content}>
          <View style={styles.titleContainer}>
              <Text style={styles.title}>BRAIN</Text>
              <Text style={[styles.title, styles.titleAccent]}>BLOX</Text>
          </View>
          
          <View style={styles.playContainer}>
              <Animated.View style={[styles.playButtonGlow, glowStyle]} />
              <AnimatedTouchable 
                style={styles.playButton} 
                onPress={() => router.push('/game')}
                entering={FadeInDown.delay(400).springify()}
              >
                <Text style={styles.playButtonText}>JOUER</Text>
              </AnimatedTouchable>
          </View>

          <View style={styles.menuContainer}>
              <TouchableOpacity 
                  style={[styles.secondaryButton, { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' }]} // Violet for Study Mode
                  onPress={() => router.push('/studies')}
              >
                <Text style={[styles.secondaryButtonText, { color: '#fff' }]}>MES ÉTUDES</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>THÈMES</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                  style={styles.secondaryButton}
                  onPress={() => router.push('/shop')}
              >
                <Text style={styles.secondaryButtonText}>BOUTIQUE</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                  style={styles.secondaryButton}
                  onPress={() => router.push('/leaderboard')}
              >
                <Text style={styles.secondaryButtonText}>CLASSEMENT</Text>
              </TouchableOpacity>
          </View>
        </Animated.View>
        
        <View style={styles.footer}>
            <Text style={styles.version}>v1.4.0 • Brain Blox</Text>
        </View>
      </View>
    </GameBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 50,
    width: '100%',
    zIndex: 1,
  },
  titleContainer: {
      alignItems: 'center',
  },
  title: {
      fontSize: 60,
      fontWeight: '900',
      color: '#fff',
      textAlign: 'center',
      letterSpacing: 2,
      lineHeight: 60,
  },
  titleAccent: {
      color: '#06B6D4', // Cyan
      textShadowColor: '#06B6D4',
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: 20,
  },
  playContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 200,
      height: 200,
  },
  playButtonGlow: {
      position: 'absolute',
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: '#EC4899', // Pink Glow
      shadowColor: '#EC4899',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 40,
  },
  playButton: {
    backgroundColor: '#fff',
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    zIndex: 10,
  },
  playButtonText: {
    color: '#000',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1,
  },
  menuContainer: {
      width: '100%',
      paddingHorizontal: 40,
      gap: 12,
  },
  secondaryButton: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  footer: {
      position: 'absolute',
      bottom: 20,
  },
  version: {
      color: 'rgba(255,255,255,0.2)',
      fontSize: 10,
  }
});
