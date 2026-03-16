/**
 * Navigation principale de l'application
 * Auth → Onboarding (langue, pays, niveau) → Tabs (selon niveau)
 */
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { useUserPreferences } from '../contexts/UserPreferencesContext';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useCelebration } from '../contexts/CelebrationContext';
import { CelebrationOverlay } from '../components/CelebrationOverlay';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { MainTabs } from './MainTabs';
import { getHeaderTitleStyle } from '../theme/getHeaderStyle';
import { typography } from '../theme/typography';
import { gradients } from '../theme/designTokens';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { session, isLoading } = useAuth();
  const { preferences, isLoading: prefsLoading } = useUserPreferences();
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { state: celebrationState, onClose: celebrationOnClose } = useCelebration();

  const screenOptions = {
    headerStyle: { backgroundColor: theme.colors.surface },
    headerTintColor: theme.colors.text,
    headerTitleStyle: getHeaderTitleStyle(),
    contentStyle: { backgroundColor: theme.colors.background },
    headerBackTitle: t.common.back,
  };

  const showOnboarding = session && !preferences.hasCompletedOnboarding;
  const isReady = !isLoading && !prefsLoading;

  useEffect(() => {
    if (isReady && Platform.OS !== 'web') {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  useEffect(() => {
    if (Platform.OS !== 'web') SplashScreen.preventAutoHideAsync();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.splash}>
        <LinearGradient
          colors={gradients.primary}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <Text style={styles.splashEmoji}>🐣</Text>
        <Text style={styles.splashTitle}>{t.common.loading}</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <CelebrationOverlay
        visible={celebrationState.visible}
        onClose={celebrationOnClose}
        type={celebrationState.type}
        title={celebrationState.title}
        subtitle={celebrationState.subtitle}
        icon={celebrationState.icon}
      />
      <Stack.Navigator
        screenOptions={{
          ...screenOptions,
          animation: 'slide_from_right',
        }}
      >
        {!session ? (
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: t.nav.register }}
            />
          </>
        ) : showOnboarding ? (
          <Stack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{ headerShown: false }}
          />
        ) : (
          <Stack.Screen
            name="Home"
            component={MainTabs}
            options={{ headerShown: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12 },
      android: { elevation: 8 },
    }),
  },
  splashEmoji: { fontSize: 80, marginBottom: 16 },
  splashTitle: { fontSize: 18, color: '#fff', fontFamily: typography.fontFamily.semiBold },
});
