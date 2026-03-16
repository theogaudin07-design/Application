/**
 * Contexte pour les sons d'ambiance - expo-audio (remplace expo-av déprécié)
 * Lecture, pause, changement fluide
 */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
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

  const player = useAudioPlayer(null, { loop: true, downloadFirst: true });
  const status = useAudioPlayerStatus(player);

  const ensureAudioMode = useCallback(async () => {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (playingSoundId && !isPaused && status.isLoaded && !status.playing) {
      player.play();
    }
  }, [playingSoundId, isPaused, status.isLoaded, status.playing, player]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((id) => {
      if (id !== null) setSelectedSoundIdState(id);
    });
  }, []);

  const stopSound = useCallback(async () => {
    try {
      player.pause();
    } catch {}
    setPlayingSoundId(null);
    setIsPaused(false);
  }, [player]);

  const pauseSound = useCallback(async () => {
    try {
      player.pause();
      setIsPaused(true);
    } catch {}
  }, [player]);

  const resumeSound = useCallback(async () => {
    try {
      player.play();
      setIsPaused(false);
    } catch {}
  }, [player]);

  const playSound = useCallback(async (soundId: string) => {
    if (soundId === NO_SOUND_ID) {
      await stopSound();
      return;
    }

    const soundDef = AMBIENT_SOUNDS.find((s) => s.id === soundId);
    if (!soundDef) return;

    if (playingSoundId === soundId && isPaused) {
      await resumeSound();
      return;
    }

    try {
      await ensureAudioMode();
      const uri = typeof soundDef.uri === 'string' ? soundDef.uri : String(soundDef.uri);
      player.replace({ uri });
      player.loop = true;
      player.volume = 1;
      player.muted = false;
      player.play();
      setPlayingSoundId(soundId);
      setIsPaused(false);
    } catch {
      setPlayingSoundId(null);
    }
  }, [player, playingSoundId, isPaused, stopSound, resumeSound, ensureAudioMode]);

  const toggleSound = useCallback(async (soundId: string) => {
    if (soundId === NO_SOUND_ID) {
      await stopSound();
      return;
    }
    if (playingSoundId === soundId && !isPaused) {
      await pauseSound();
      return;
    }
    if (playingSoundId === soundId && isPaused) {
      await resumeSound();
      return;
    }
    await playSound(soundId);
  }, [playingSoundId, isPaused, playSound, pauseSound, resumeSound, stopSound]);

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
