import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const extra = Constants.expoConfig?.extra ?? {};
const SUPABASE_URL: string | undefined = extra.supabaseUrl;
const SUPABASE_ANON_KEY: string | undefined = extra.supabaseAnonKey;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Configuration Supabase manquante : vérifie SUPABASE_URL et SUPABASE_ANON_KEY dans .env');
}

const CHUNK_SIZE = 2000;

const chunkCountKey = (key: string) => `${key}_chunks`;
const chunkKey = (key: string, index: number) => `${key}_${index}`;

/**
 * expo-secure-store plafonne chaque valeur à 2048 octets, ce qu'une session
 * Supabase (access + refresh token) peut dépasser. Cet adaptateur découpe
 * silencieusement les valeurs en fragments pour rester sur SecureStore
 * sans jamais toucher cette limite.
 */
const secureStoreAdapter = {
  async getItem(key: string) {
    const countRaw = await SecureStore.getItemAsync(chunkCountKey(key));
    if (!countRaw) return null;

    const count = Number(countRaw);
    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) => SecureStore.getItemAsync(chunkKey(key, index)))
    );

    if (chunks.some((chunk) => chunk === null)) return null;
    return chunks.join('');
  },
  async setItem(key: string, value: string) {
    const previousCount = Number((await SecureStore.getItemAsync(chunkCountKey(key))) ?? 0);
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += CHUNK_SIZE) {
      chunks.push(value.slice(i, i + CHUNK_SIZE));
    }

    await Promise.all(chunks.map((chunk, index) => SecureStore.setItemAsync(chunkKey(key, index), chunk)));
    await Promise.all(
      Array.from({ length: Math.max(0, previousCount - chunks.length) }, (_, i) =>
        SecureStore.deleteItemAsync(chunkKey(key, chunks.length + i))
      )
    );
    await SecureStore.setItemAsync(chunkCountKey(key), String(chunks.length));
  },
  async removeItem(key: string) {
    const countRaw = await SecureStore.getItemAsync(chunkCountKey(key));
    const count = Number(countRaw ?? 0);
    await Promise.all(Array.from({ length: count }, (_, index) => SecureStore.deleteItemAsync(chunkKey(key, index))));
    await SecureStore.deleteItemAsync(chunkCountKey(key));
  },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: secureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
