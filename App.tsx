/**
 * Point d'entrée de l'application
 * Fournit les providers (Auth, Thème) et la navigation
 * Typographie premium DM Sans
 */
import React from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { AuthProvider } from './src/contexts/AuthContext';
import { UserPreferencesProvider } from './src/contexts/UserPreferencesContext';
import { SRSConfigProvider } from './src/contexts/SRSConfigContext';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { GamificationProvider } from './src/contexts/GamificationContext';
import { AnatomyProgressProvider } from './src/contexts/AnatomyProgressContext';
import { AmbientSoundProvider } from './src/contexts/AmbientSoundContext';
import { CelebrationProvider } from './src/contexts/CelebrationContext';
import { GamificationCelebrationListener } from './src/components/GamificationCelebrationListener';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { WebAuthGate } from './src/components/WebAuthGate';
import { AppNavigator } from './src/navigation/AppNavigator';

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  React.useEffect(() => {
    if (fontsLoaded || fontError) {
      if (Platform.OS !== 'web') SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
    <WebAuthGate>
    <SafeAreaProvider>
    <GestureHandlerRootView style={{ flex: 1 }}>
    <AuthProvider>
      <UserPreferencesProvider>
        <SRSConfigProvider>
          <ThemeProvider>
            <GamificationProvider>
              <AmbientSoundProvider>
              <CelebrationProvider>
                <GamificationCelebrationListener />
                <AnatomyProgressProvider>
                  <AppNavigator />
                <StatusBar style="auto" />
                </AnatomyProgressProvider>
              </CelebrationProvider>
              </AmbientSoundProvider>
            </GamificationProvider>
          </ThemeProvider>
        </SRSConfigProvider>
      </UserPreferencesProvider>
    </AuthProvider>
    </GestureHandlerRootView>
    </SafeAreaProvider>
    </WebAuthGate>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
  },
});
