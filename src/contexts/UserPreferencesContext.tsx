/**
 * Préférences utilisateur : langue, pays, niveau scolaire
 * Persistées localement (AsyncStorage)
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@user_preferences';

export interface UserPreferences {
  language: string;
  country: string;
  schoolLevel: string;
  hasCompletedOnboarding: boolean;
  /** Heure préférée pour les rappels (0-23) */
  preferredReviewHour?: number;
}

const DEFAULT_PREFS: UserPreferences = {
  language: 'fr',
  country: 'FR',
  schoolLevel: 'terminale',
  hasCompletedOnboarding: false,
  preferredReviewHour: 9,
};

interface UserPreferencesContextType {
  preferences: UserPreferences;
  isLoading: boolean;
  setLanguage: (code: string) => Promise<void>;
  setCountry: (code: string) => Promise<void>;
  setSchoolLevel: (id: string) => Promise<void>;
  completeOnboarding: (prefs: Partial<UserPreferences>) => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

const UserPreferencesContext = createContext<UserPreferencesContextType | undefined>(undefined);

export function UserPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFS);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserPreferences>;
        setPreferences((p) => ({ ...DEFAULT_PREFS, ...p, ...parsed }));
      }
    } catch {
      /* ignore */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const persist = useCallback(async (next: Partial<UserPreferences>) => {
    const merged = { ...DEFAULT_PREFS, ...preferences, ...next };
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      setPreferences(merged);
    } catch {
      setPreferences(merged);
    }
  }, [preferences]);

  const setLanguage = useCallback(
    async (code: string) => {
      await persist({ language: code });
    },
    [persist]
  );

  const setCountry = useCallback(
    async (code: string) => {
      await persist({ country: code });
    },
    [persist]
  );

  const setSchoolLevel = useCallback(
    async (id: string) => {
      await persist({ schoolLevel: id });
    },
    [persist]
  );

  const completeOnboarding = useCallback(
    async (prefs: Partial<UserPreferences>) => {
      await persist({ ...prefs, hasCompletedOnboarding: true });
    },
    [persist]
  );

  const resetOnboarding = useCallback(async () => {
    await persist({ hasCompletedOnboarding: false });
  }, [persist]);

  return (
    <UserPreferencesContext.Provider
      value={{
        preferences,
        isLoading,
        setLanguage,
        setCountry,
        setSchoolLevel,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  if (context === undefined) {
    throw new Error('useUserPreferences must be used within UserPreferencesProvider');
  }
  return context;
}
