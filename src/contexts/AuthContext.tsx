/**
 * Contexte d'authentification
 * Gère l'état de connexion et les méthodes signIn/signOut/signUp
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { authService } from '../services/auth';
import { isSupabaseConfigured } from '../services/supabase';

interface AuthContextType {
  session: Session | null;
  isLoading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInDemo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setSession(null);
      setIsLoading(false);
      return;
    }

    // Récupérer la session initiale (ignore les erreurs réseau)
    authService.getSession()
      .then((s) => {
        setSession(s);
        setIsLoading(false);
      })
      .catch(() => {
        setSession(null);
        setIsLoading(false);
      });

    // Écouter les changements d'auth
    const { data: { subscription } } = authService.onAuthStateChange((_, s) => {
      setSession(s as Session | null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    await authService.signIn(email, password);
  };

  const signUp = async (email: string, password: string) => {
    await authService.signUp(email, password);
  };

  const signOut = async () => {
    setIsDemoMode(false);
    try {
      await authService.signOut();
    } catch {
      /* ignore */
    }
    setSession(null);
  };

  const signInDemo = () => {
    setIsDemoMode(true);
    setSession({ user: { email: 'demo@demo.com' } } as Session);
  };

  return (
    <AuthContext.Provider value={{ session: isDemoMode ? { user: { email: 'demo@demo.com' } } as Session : session, isLoading, isDemoMode, signIn, signUp, signOut, signInDemo }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
