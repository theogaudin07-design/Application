/**
 * Service d'authentification Supabase
 * Gère connexion, inscription et déconnexion
 */
import * as SecureStore from 'expo-secure-store';
import { supabase } from './supabase';

const SESSION_KEY = 'supabase_session';

/**
 * Stocke la session de manière sécurisée (Expo SecureStore)
 */
async function setSession(session: string | null) {
  if (session) {
    await SecureStore.setItemAsync(SESSION_KEY, session);
  } else {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }
}

export const authService = {
  async getSession() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.session) {
      await setSession(JSON.stringify(data.session));
    }
  },

  async signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (data.session) {
      await setSession(JSON.stringify(data.session));
    }
  },

  async signOut() {
    await supabase.auth.signOut();
    await setSession(null);
  },

  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
  },
};
