import 'react-native-reanimated';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AudioController } from '../src/components/AudioController';
import { ThemeProvider } from '../src/theme/ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="leaderboard/index" options={{ headerShown: false }} />
        <Stack.Screen name="game/index" options={{ gestureEnabled: false }} />
        <Stack.Screen name="studies/index" options={{ headerShown: false }} />
      </Stack>
      <AudioController />
    </ThemeProvider>
  );
}
