/**
 * Contexte de célébration - badge, niveau, défi atteint
 * L'overlay est rendu dans AppNavigator (dans NavigationContainer) pour accéder à useNavigation
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import { View } from 'react-native';

type CelebrationType = 'badge' | 'level' | 'daily';

interface CelebrationState {
  visible: boolean;
  type: CelebrationType;
  title: string;
  subtitle?: string;
  icon?: string;
}

interface CelebrationContextType {
  showCelebration: (type: CelebrationType, title: string, subtitle?: string, icon?: string) => void;
  state: CelebrationState;
  onClose: () => void;
}

const CelebrationContext = createContext<CelebrationContextType | undefined>(undefined);

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CelebrationState>({
    visible: false,
    type: 'badge',
    title: '',
  });

  const showCelebration = useCallback((type: CelebrationType, title: string, subtitle?: string, icon?: string) => {
    setState({ visible: true, type, title, subtitle, icon });
  }, []);

  const onClose = useCallback(() => {
    setState((s) => ({ ...s, visible: false }));
  }, []);

  return (
    <CelebrationContext.Provider value={{ showCelebration, state, onClose }}>
      <View style={{ flex: 1 }}>{children}</View>
    </CelebrationContext.Provider>
  );
}

const DEFAULT_STATE: CelebrationState = { visible: false, type: 'badge', title: '' };

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  return ctx ?? { showCelebration: () => {}, state: DEFAULT_STATE, onClose: () => {} };
}
