import { useState } from 'react';
import { Alert, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { Button, Card, ListRow } from '@/components/ui';
import { useThemeColors } from '@/theme';
import { signOut } from '@/data/repositories/authRepository';

const ITEMS = [
  { href: '/reglages/protein', title: 'Objectif protéines', subtitle: 'Grammes par kg de poids de corps' },
  { href: '/reglages/gyms', title: 'Salles de sport', subtitle: 'Où tu vas t’entraîner' },
  { href: '/reglages/session-types', title: 'Types de séance', subtitle: 'Catégories et couleurs' },
  { href: '/reglages/food-types', title: 'Types d’aliments', subtitle: 'Aliments habituels et leurs protéines' },
] as const;

export default function SettingsMenuScreen() {
  const c = useThemeColors();
  const [signingOut, setSigningOut] = useState(false);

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
        <Text className="font-bold text-h1 text-text dark:text-text-dark">Réglages</Text>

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

        <Button title="Se déconnecter" variant="danger" onPress={handleSignOut} loading={signingOut} disabled={signingOut} fullWidth />

        {__DEV__ ? (
          <Link href="/ui-kit" className="text-center text-caption text-muted dark:text-muted-dark">
            UI Kit (dev)
          </Link>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
