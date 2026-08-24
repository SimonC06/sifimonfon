import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useColorScheme } from 'nativewind';
import { ChevronRight } from 'lucide-react-native';
import Constants from 'expo-constants';

import { PageTitle } from '@/components/PageTitle';
import { Button, Card, ListRow, SectionHeader, Segmented } from '@/components/ui';
import { useThemeColors } from '@/theme';
import { signOut } from '@/data/repositories/authRepository';
import { loadThemePreference, saveThemePreference, type ThemePreference } from '@/lib/themePreference';

const ITEMS = [
  { href: '/reglages/protein', title: 'Objectif protéines', subtitle: 'Grammes par kg de poids de corps' },
  { href: '/reglages/gyms', title: 'Salles de sport', subtitle: 'Où tu vas t’entraîner' },
  { href: '/reglages/session-types', title: 'Types de séance', subtitle: 'Catégories et couleurs' },
  { href: '/reglages/food-types', title: 'Types d’aliments', subtitle: 'Aliments habituels et leurs protéines' },
] as const;

const THEME_OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: 'Système', value: 'system' },
  { label: 'Clair', value: 'light' },
  { label: 'Sombre', value: 'dark' },
];

export default function SettingsMenuScreen() {
  const c = useThemeColors();
  const { setColorScheme } = useColorScheme();
  const [signingOut, setSigningOut] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference>('system');

  useEffect(() => {
    loadThemePreference().then(setThemePreference);
  }, []);

  function handleChangeTheme(label: string) {
    const preference = THEME_OPTIONS.find((o) => o.label === label)?.value ?? 'system';
    setThemePreference(preference);
    setColorScheme(preference);
    saveThemePreference(preference);
  }

  async function handleSignOut() {
    Alert.alert('Se déconnecter', 'Tu vas devoir te reconnecter pour retrouver tes données.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
          } finally {
            setSigningOut(false);
          }
        },
      },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-6">
        <PageTitle>Réglages</PageTitle>

        <Card padded={false} className="overflow-hidden">
          {ITEMS.map((item, i) => (
            <ListRow
              key={item.href}
              title={item.title}
              subtitle={item.subtitle}
              onPress={() => router.push(item.href)}
              last={i === ITEMS.length - 1}
              right={<ChevronRight size={20} color={c.faint} />}
            />
          ))}
        </Card>

        <View>
          <SectionHeader title="Apparence" />
          <Segmented
            options={THEME_OPTIONS.map((o) => o.label)}
            value={THEME_OPTIONS.find((o) => o.value === themePreference)?.label ?? 'Système'}
            onChange={handleChangeTheme}
          />
        </View>

        <Button title="Se déconnecter" variant="danger" onPress={handleSignOut} loading={signingOut} disabled={signingOut} fullWidth />

        <Text className="font-mono text-caption text-muted dark:text-muted-dark text-center">
          GymTracker · version {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
