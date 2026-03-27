import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useGameStore } from '../../src/store/gameStore';
import { Board } from '../../src/components/Board';
import { DraggableShape } from '../../src/components/DraggableShape';
import { QuizOverlay } from '../../src/components/QuizOverlay';
import { SettingsModal } from '../../src/components/SettingsModal';
import { HUD } from '../../src/components/HUD';
import { GameBackground } from '../../src/components/GameBackground';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../src/theme/ThemeContext';

export default function GameScreen() {
  const router = useRouter();
  const { score, shapes, startGame, isGameOver } = useGameStore();
  const { themeColors } = useTheme();
  const [boardY, setBoardY] = useState(0);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const boardWrapperRef = useRef<View>(null);

  useEffect(() => {
    startGame();
  }, []);

  return (
    <GameBackground>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView style={styles.container}>
          <StatusBar style="light" />
          
          {/* Header */}
          <View style={styles.header}>
              <View style={styles.hudWrapper}>
                  <HUD />
              </View>

              <TouchableOpacity 
                  onPress={() => setIsSettingsVisible(true)} 
                  style={styles.settingsButton}
              >
                  <Ionicons name="settings-sharp" size={28} color={themeColors.text} />
              </TouchableOpacity>
          </View>

          {/* Game Area */}
          <View style={styles.gameArea}>
              <View 
                  style={[styles.boardWrapper, { shadowColor: themeColors.shadow }]}
                  onLayout={(event) => {
                      // Web-safe: `event.target.measure` doesn't exist on react-native-web.
                      // Prefer measuring from the ref when available, fallback to onLayout Y.
                      const anyRef = boardWrapperRef.current as any;
                      if (anyRef?.measure) {
                        anyRef.measure((x: number, y: number, width: number, height: number, pageX: number, pageY: number) => {
                          setBoardY(pageY);
                        });
                      } else {
                        setBoardY(event.nativeEvent.layout.y ?? 0);
                      }
                  }}
                  ref={boardWrapperRef}
              >
                  <Board />
              </View>

              {/* Hand / Shapes */}
              <View style={styles.handContainer}>
                  {shapes.map((shape) => (
                      <View key={shape.id} style={styles.shapeWrapper}>
                           <DraggableShape shape={shape} boardY={boardY} />
                      </View>
                  ))}
              </View>
          </View>

          {/* Game Over Modal */}
          {isGameOver && (
              <Animated.View entering={FadeInUp} style={[styles.gameOverOverlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}>
                  <Text style={[styles.gameOverText, { color: themeColors.danger }]}>GAME OVER</Text>
                  <Text style={[styles.finalScore, { color: themeColors.text }]}>Score: {score}</Text>
                  
                  <TouchableOpacity style={[styles.restartButton, { backgroundColor: themeColors.primary }]} onPress={startGame}>
                      <Text style={styles.restartButtonText}>REJOUER</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={[styles.restartButton, styles.secondaryBtn, { borderColor: themeColors.text }]} onPress={() => router.back()}>
                      <Text style={[styles.secondaryBtnText, { color: themeColors.textSecondary }]}>QUITTER</Text>
                  </TouchableOpacity>
              </Animated.View>
          )}
          
          <QuizOverlay />
          
          <SettingsModal visible={isSettingsVisible} onClose={() => setIsSettingsVisible(false)} />

        </SafeAreaView>
      </GestureHandlerRootView>
    </GameBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: 20,
      paddingTop: 10,
      height: 100,
      zIndex: 100,
  },
  hudWrapper: {
      flex: 1,
      alignItems: 'flex-start',
  },
  settingsButton: {
      position: 'absolute',
      top: 50,
      right: 20,
      zIndex: 9999,
      padding: 10,
      backgroundColor: 'rgba(0,0,0,0.3)',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
  },
  gameArea: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 30,
  },
  boardWrapper: {
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.6,
      shadowRadius: 30,
  },
  handContainer: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      width: '100%',
      paddingHorizontal: 10,
      height: 120, 
      alignItems: 'center',
  },
  shapeWrapper: {
      width: 100,
      height: 100,
      alignItems: 'center',
      justifyContent: 'center',
  },
  gameOverOverlay: {
      ...StyleSheet.absoluteFillObject,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
      padding: 20,
  },
  gameOverText: {
      fontSize: 48,
      fontWeight: '900',
      marginBottom: 10,
  },
  finalScore: {
      fontSize: 32,
      marginBottom: 50,
      fontWeight: 'bold',
  },
  restartButton: {
      paddingHorizontal: 50,
      paddingVertical: 18,
      borderRadius: 100,
      marginBottom: 20,
      width: '100%',
      alignItems: 'center',
  },
  restartButtonText: {
      color: '#000',
      fontWeight: '900',
      fontSize: 18,
  },
  secondaryBtn: {
      backgroundColor: 'transparent',
      borderWidth: 2,
  },
  secondaryBtnText: {
      fontWeight: 'bold',
      fontSize: 16,
  }
});
