import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'theme-preference';

export type ThemePreference = 'light' | 'dark' | 'system';

export async function loadThemePreference(): Promise<ThemePreference> {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  return value === 'light' || value === 'dark' ? value : 'system';
}

export async function saveThemePreference(preference: ThemePreference): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, preference);
}
