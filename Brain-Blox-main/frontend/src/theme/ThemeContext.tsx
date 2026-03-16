import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeColors, THEME_CONFIG, AVAILABLE_THEMES } from './ThemeConfig';

interface ThemeContextType {
  currentTheme: string;
  themeColors: ThemeColors;
  setTheme: (id: string) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [currentTheme, setCurrentTheme] = useState<string>('dark');

  useEffect(() => {
    AsyncStorage.getItem('theme').then((saved) => {
      if (saved && THEME_CONFIG[saved]) {
        setCurrentTheme(saved);
      }
    });
  }, []);

  const handleSetTheme = (id: string) => {
    if (THEME_CONFIG[id]) {
      setCurrentTheme(id);
      AsyncStorage.setItem('theme', id).catch(console.error);
    }
  };

  const toggleTheme = () => {
    // Basic toggle between dark and light for now, or cycle?
    // Let's stick to Dark <-> Light for the toggle switch
    handleSetTheme(currentTheme === 'dark' ? 'light' : 'dark');
  };

  // Safe fallback
  const themeColors = THEME_CONFIG[currentTheme] || THEME_CONFIG['dark'];

  return (
    <ThemeContext.Provider value={{ currentTheme, themeColors, setTheme: handleSetTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
