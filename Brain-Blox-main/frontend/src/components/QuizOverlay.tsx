import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { useGameStore } from '../store/gameStore';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, ZoomIn, ZoomOut, useSharedValue, useAnimatedStyle, withTiming, withSequence } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';

export const QuizOverlay = () => {
  const { isQuizVisible, currentQuestion, answerQuiz, closeQuiz } = useGameStore();
  const { themeColors } = useTheme();
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  const [timeLeft, setTimeLeft] = useState(10); 

  useEffect(() => {
      if (isQuizVisible) {
          setTimeLeft(10);
          setSelectedIdx(null);
          setIsCorrect(null);
          
          const timer = setInterval(() => {
              setTimeLeft((prev) => {
                  if (prev <= 1) {
                      clearInterval(timer);
                      closeQuiz();
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
          return () => clearInterval(timer);
      }
  }, [isQuizVisible]);

  if (!isQuizVisible || !currentQuestion) return null;

  const handleAnswer = (idx: number) => {
    if (selectedIdx !== null) return; 

    setSelectedIdx(idx);
    const correct = answerQuiz(idx);
    setIsCorrect(correct);

    setTimeout(() => {
        closeQuiz();
    }, 2000);
  };

  return (
    <Modal transparent animationType="none" visible={isQuizVisible}>
      <View style={styles.overlay}>
        <Animated.View 
            entering={ZoomIn} 
            exiting={ZoomOut} 
            style={[
                styles.card, 
                { backgroundColor: themeColors.surface, borderColor: themeColors.primary }
            ]}
        >
          <View style={styles.header}>
              <View style={[styles.badge, { backgroundColor: themeColors.primary }]}>
                  <Ionicons name="school" size={20} color="#fff" />
                  <Text style={styles.badgeText}>BONUS SAVOIR</Text>
              </View>
              <View style={[styles.timer, { borderColor: themeColors.text }, timeLeft < 4 && styles.timerWarning]}>
                  <Text style={[styles.timerText, { color: themeColors.text }]}>{timeLeft}s</Text>
              </View>
          </View>
          
          <Text style={[styles.question, { color: themeColors.text }]}>{currentQuestion.question}</Text>

          <View style={styles.options}>
            {currentQuestion.options.map((opt, idx) => {
                let backgroundColor = themeColors.gridColor;
                let borderColor = themeColors.gridColor;
                let textColor = themeColors.text;

                if (selectedIdx !== null) {
                    if (idx === currentQuestion.correctIndex) {
                        backgroundColor = 'rgba(0, 255, 0, 0.2)';
                        borderColor = '#00FF00';
                    } else if (idx === selectedIdx) {
                        backgroundColor = 'rgba(255, 0, 0, 0.2)';
                        borderColor = '#FF0000';
                    }
                }

                return (
                    <TouchableOpacity
                        key={idx}
                        style={[styles.optionButton, { backgroundColor, borderColor }]}
                        onPress={() => handleAnswer(idx)}
                        disabled={selectedIdx !== null}
                    >
                        <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
                    </TouchableOpacity>
                );
            })}
          </View>

          {isCorrect !== null && (
              <Animated.View entering={FadeIn} style={styles.feedback}>
                  <Text style={[styles.feedbackText, { color: isCorrect ? '#00FF00' : '#FF0000' }]}>
                      {isCorrect ? 'EXCELLENT !' : 'OUPS...'}
                  </Text>
                  <Text style={[styles.explanation, { color: themeColors.textSecondary }]}>{currentQuestion.explanation}</Text>
              </Animated.View>
          )}
          
          {selectedIdx === null && (
              <TouchableOpacity onPress={closeQuiz} style={styles.skipButton}>
                  <Text style={[styles.skipText, { color: themeColors.textSecondary }]}>Passer (Récompense réduite)</Text>
              </TouchableOpacity>
          )}

        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  header: {
      flexDirection: 'row',
      width: '100%',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 30,
  },
  badge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      gap: 6,
  },
  badgeText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 12,
  },
  timer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      borderWidth: 2,
      justifyContent: 'center',
      alignItems: 'center',
  },
  timerWarning: {
      borderColor: '#FF3B30',
  },
  timerText: {
      fontWeight: 'bold',
  },
  question: {
      fontSize: 22,
      fontWeight: '700',
      textAlign: 'center',
      marginBottom: 30,
      lineHeight: 30,
  },
  options: {
      width: '100%',
      gap: 12,
  },
  optionButton: {
      padding: 18,
      borderRadius: 16,
      alignItems: 'center',
      borderWidth: 1,
  },
  optionText: {
      fontSize: 16,
      fontWeight: '600',
  },
  feedback: {
      marginTop: 25,
      alignItems: 'center',
      backgroundColor: 'rgba(255,255,255,0.05)',
      padding: 15,
      borderRadius: 12,
      width: '100%',
  },
  feedbackText: {
      fontSize: 20,
      fontWeight: '900',
      marginBottom: 8,
      textTransform: 'uppercase',
  },
  explanation: {
      textAlign: 'center',
      fontSize: 14,
      lineHeight: 20,
  },
  skipButton: {
      marginTop: 20,
      padding: 10,
  },
  skipText: {
      fontSize: 12,
  }
});
