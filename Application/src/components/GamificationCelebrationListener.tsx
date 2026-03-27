/**
 * Écoute les changements gamification et déclenche les célébrations
 */
import React, { useEffect, useRef } from 'react';
import { useGamification } from '../contexts/GamificationContext';
import { useCelebration } from '../contexts/CelebrationContext';
import { BADGES } from '../contexts/GamificationContext';

export function GamificationCelebrationListener() {
  const { level, totalXp, unlockedBadges } = useGamification();
  const { showCelebration } = useCelebration();
  const prevLevel = useRef(level);
  const prevBadges = useRef<string[]>([]);

  const levelInitialized = useRef(false);
  useEffect(() => {
    if (!levelInitialized.current) {
      prevLevel.current = level;
      levelInitialized.current = true;
      return;
    }
    if (level > prevLevel.current) {
      prevLevel.current = level;
      showCelebration('level', `Niveau ${level} !`, 'Continue comme ça', '⬆️');
    }
  }, [level, showCelebration]);

  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      prevBadges.current = [...unlockedBadges];
      isInitialMount.current = false;
      return;
    }
    const newId = unlockedBadges.find((id) => !prevBadges.current.includes(id));
    if (newId) {
      const badge = BADGES.find((b) => b.id === newId);
      prevBadges.current = [...unlockedBadges];
      if (badge) {
        showCelebration('badge', `Badge : ${badge.label}`, undefined, badge.icon);
      }
    } else {
      prevBadges.current = [...unlockedBadges];
    }
  }, [unlockedBadges, showCelebration]);

  return null;
}
