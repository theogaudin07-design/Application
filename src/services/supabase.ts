/**
 * Client Supabase
 * Configure la connexion au backend (auth, base de données, storage)
 *
 * IMPORTANT: Remplace SUPABASE_URL et SUPABASE_ANON_KEY par tes valeurs
 * depuis https://supabase.com/dashboard/project/_/settings/api
 */
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { authStorage } from './storage';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'YOUR_ANON_KEY';

/** True si Supabase est configuré (évite les erreurs réseau au démarrage) */
export const isSupabaseConfigured = 
  !SUPABASE_URL.includes('YOUR_PROJECT') && SUPABASE_ANON_KEY !== 'YOUR_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});
