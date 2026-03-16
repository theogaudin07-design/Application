import { create } from 'zustand';
import { ThemeConfig, getCurrentTheme } from '../theme/ThemeConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
  currentTheme: 'dark' | 'light';
  theme: ThemeConfig;
  toggleTheme: () => void;
  setTheme: (mode: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  currentTheme: 'dark',
  theme: getCurrentTheme('dark'),
  
  toggleTheme: () => {
    const newMode = get().currentTheme === 'dark' ? 'light' : 'dark';
    get().setTheme(newMode);
  },

  setTheme: (mode) => {
    const theme = getCurrentTheme(mode);
    set({ currentTheme: mode, theme });
    AsyncStorage.setItem('theme', mode).catch(console.error);
  }
}));

// Initialize theme from storage (web-safe: avoid running in Node/SSR where `window` doesn't exist)
if (typeof window !== 'undefined') {
  AsyncStorage.getItem('theme').then((mode) => {
    if (mode === 'light' || mode === 'dark') {
      useThemeStore.getState().setTheme(mode);
    }
  }).catch(console.error);
}
