/**
 * Brain Blast Révision - Jeu de blocs puzzle avec quiz intégré
 * Intégré depuis Brain-Blox, thème adapté à l'application
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useGameStore } from '../games/blockblast/store/gameStore';
import { Board } from '../games/blockblast/components/Board';
import { DraggableShape } from '../games/blockblast/components/DraggableShape';
import { QuizOverlay } from '../games/blockblast/components/QuizOverlay';
import { SettingsModal } from '../games/blockblast/components/SettingsModal';
import { HUD } from '../games/blockblast/components/HUD';
import { GameBackground } from '../games/blockblast/components/GameBackground';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useBlockBlastTheme } from '../games/blockblast/themeAdapter';
import { preloadDocumentQuestions } from '../games/blockblast/education/questions';

export function BlockBlastRevisionScreen() {
  const navigation = useNavigation();
  const { score, shapes, startGame, isGameOver } = useGameStore();
  const themeColors = useBlockBlastTheme();
  const [boardY, setBoardY] = useState(0);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const boardWrapperRef = useRef<View>(null);

  useEffect(() => {
    startGame();
  }, []);

  useEffect(() => {
    preloadDocumentQuestions();
  }, []);

  return (
    <GameBackground>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView style={[styles.container, { backgroundColor: 'transparent' }]}>
          <View style={styles.header}>
            <View style={styles.hudWrapper}>
              <HUD />
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={() => setIsSettingsVisible(true)}
                style={[styles.iconButton, { borderColor: themeColors.gridColor }]}
              >
                <Ionicons name="settings-sharp" size={24} color={themeColors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => (navigation as any).goBack()}
                style={[styles.iconButton, { borderColor: themeColors.gridColor }]}
              >
                <Ionicons name="close" size={26} color={themeColors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.gameArea}>
            <View
              style={[styles.boardWrapper, { shadowColor: themeColors.text }]}
              onLayout={(event) => {
                const anyRef = boardWrapperRef.current as any;
                if (anyRef?.measure) {
                  anyRef.measure((_x: number, _y: number, _w: number, _h: number, _px: number, pageY: number) => {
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

            <View style={styles.handContainer}>
              {shapes.map((shape) => (
                <View key={shape.id} style={styles.shapeWrapper}>
                  <DraggableShape shape={shape} boardY={boardY} />
                </View>
              ))}
            </View>
          </View>

          {isGameOver && (
            <Animated.View
              entering={FadeInUp}
              style={[styles.gameOverOverlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}
            >
              <Text style={[styles.gameOverText, { color: themeColors.danger }]}>
                GAME OVER
              </Text>
              <Text style={[styles.finalScore, { color: themeColors.text }]}>
                Score: {score}
              </Text>
              <TouchableOpacity
                style={[styles.restartButton, { backgroundColor: themeColors.primary }]}
                onPress={startGame}
              >
                <Text style={styles.restartButtonText}>REJOUER</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.restartButton, styles.secondaryBtn, { borderColor: themeColors.text }]}
                onPress={() => (navigation as any).goBack()}
              >
                <Text style={[styles.secondaryBtnText, { color: themeColors.textSecondary }]}>
                  QUITTER
                </Text>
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
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 10,
    height: 100,
    zIndex: 100,
  },
  hudWrapper: { flex: 1, alignItems: 'flex-start' },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 9999,
  },
  iconButton: {
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    borderWidth: 1,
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
  gameOverText: { fontSize: 48, fontWeight: '900', marginBottom: 10 },
  finalScore: { fontSize: 32, marginBottom: 50, fontWeight: 'bold' },
  restartButton: {
    paddingHorizontal: 50,
    paddingVertical: 18,
    borderRadius: 100,
    marginBottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  restartButtonText: { color: '#000', fontWeight: '900', fontSize: 18 },
  secondaryBtn: { backgroundColor: 'transparent', borderWidth: 2 },
  secondaryBtnText: { fontWeight: 'bold', fontSize: 16 },
});
