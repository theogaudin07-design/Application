/**
 * Version web légère - pas d'expo-audio (évite freeze)
 * Les sons d'ambiance sont désactivés sur le web
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AMBIENT_SOUNDS, NO_SOUND_ID, type AmbientSound } from '../data/ambientSounds';

const STORAGE_KEY = '@ambient_sound_selected';

interface AmbientSoundContextValue {
  selectedSoundId: string;
  playingSoundId: string | null;
  isPaused: boolean;
  playSound: (soundId: string) => Promise<void>;
  stopSound: () => Promise<void>;
  pauseSound: () => Promise<void>;
  resumeSound: () => Promise<void>;
  toggleSound: (soundId: string) => Promise<void>;
  setSelectedSoundId: (id: string) => Promise<void>;
  sounds: AmbientSound[];
}

const AmbientSoundContext = createContext<AmbientSoundContextValue | null>(null);

export function AmbientSoundProvider({ children }: { children: React.ReactNode }) {
  const [selectedSoundId, setSelectedSoundIdState] = useState(NO_SOUND_ID);
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  React.useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((id) => {
      if (id !== null) setSelectedSoundIdState(id);
    });
  }, []);

  const stopSound = useCallback(async () => {
    setPlayingSoundId(null);
    setIsPaused(false);
  }, []);

  const pauseSound = useCallback(async () => {
    setIsPaused(true);
  }, []);

  const resumeSound = useCallback(async () => {
    setIsPaused(false);
  }, []);

  const playSound = useCallback(async (_soundId: string) => {
    setPlayingSoundId(null);
  }, []);

  const toggleSound = useCallback(async (_soundId: string) => {
    setPlayingSoundId(null);
  }, []);

  const setSelectedSoundId = useCallback(async (id: string) => {
    setSelectedSoundIdState(id);
    await AsyncStorage.setItem(STORAGE_KEY, id);
  }, []);

  const value: AmbientSoundContextValue = {
    selectedSoundId,
    playingSoundId,
    isPaused,
    playSound,
    stopSound,
    pauseSound,
    resumeSound,
    toggleSound,
    setSelectedSoundId,
    sounds: AMBIENT_SOUNDS,
  };

  return (
    <AmbientSoundContext.Provider value={value}>
      {children}
    </AmbientSoundContext.Provider>
  );
}

export function useAmbientSound() {
  const ctx = useContext(AmbientSoundContext);
  if (!ctx) throw new Error('useAmbientSound must be used within AmbientSoundProvider');
  return ctx;
}
