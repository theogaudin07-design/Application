/**
 * Porte d'accès privée pour la version web
 * Demande un mot de passe avant d'afficher l'app (toi + co-fondatrice)
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Constants from 'expo-constants';

const STORAGE_KEY = 'app_web_unlocked';

function getStoredUnlock(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function setStoredUnlock(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {}
}

function getExpectedPassword(): string {
  const fromEnv = process.env.EXPO_PUBLIC_APP_PASSWORD || '';
  const fromConfig = Constants.expoConfig?.extra?.appPassword || '';
  return fromEnv || fromConfig;
}

export function WebAuthGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const expectedPassword = getExpectedPassword();

  useEffect(() => {
    if (Platform.OS !== 'web') {
      setUnlocked(true);
      return;
    }
    if (!expectedPassword || expectedPassword.trim() === '') {
      setUnlocked(true);
      return;
    }
    setUnlocked(getStoredUnlock());
  }, [expectedPassword]);

  const handleSubmit = () => {
    if (!expectedPassword) {
      setUnlocked(true);
      return;
    }
    if (password.trim() === expectedPassword.trim()) {
      setStoredUnlock();
      setUnlocked(true);
      setError('');
    } else {
      setError('Mot de passe incorrect');
    }
  };

  if (Platform.OS !== 'web' || unlocked || !expectedPassword || expectedPassword.trim() === '') {
    return <>{children}</>;
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <View style={styles.card}>
        <Text style={styles.title}>Accès privé</Text>
        <Text style={styles.subtitle}>Entre le mot de passe pour accéder à l'application</Text>
        <TextInput
          style={styles.input}
          placeholder="Mot de passe"
          placeholderTextColor="#9CA3AF"
          value={password}
          onChangeText={(t) => { setPassword(t); setError(''); }}
          onSubmitEditing={handleSubmit}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <TouchableOpacity style={styles.button} onPress={handleSubmit} activeOpacity={0.8}>
          <Text style={styles.buttonText}>Accéder</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
    marginBottom: 16,
  },
  error: {
    color: '#DC2626',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
