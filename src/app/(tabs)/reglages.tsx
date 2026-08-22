import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';

import { Button, Card, SectionHeader, TextField } from '@/components/ui';
import { signOut } from '@/data/repositories/authRepository';
import { getMyProfile, setProteinPerKg } from '@/data/repositories/profileRepository';

export default function SettingsScreen() {
  const [ratioInput, setRatioInput] = useState('1.8');
  const [saved, setSaved] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    getMyProfile().then((profile) => setRatioInput(String(profile.proteinPerKg)));
  }, []);

  async function handleSaveRatio() {
    const value = Number(ratioInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) return;
    await setProteinPerKg(value);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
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
      <View className="px-4 pt-4 gap-6">
        <Text className="font-bold text-h1 text-text dark:text-text-dark">Réglages</Text>

        <View>
          <SectionHeader title="Objectif protéines" />
          <Card className="gap-3">
            <TextField
              label="Grammes par kg de poids de corps"
              value={ratioInput}
              onChangeText={setRatioInput}
              keyboardType="decimal-pad"
              hint="Utilisé pour calculer ton objectif journalier."
            />
            <Button title={saved ? 'Enregistré ✓' : 'Enregistrer'} onPress={handleSaveRatio} />
          </Card>
        </View>

        <Button title="Se déconnecter" variant="danger" onPress={handleSignOut} disabled={signingOut} fullWidth />

        {__DEV__ ? (
          <Link href="/ui-kit" className="text-center text-caption text-muted dark:text-muted-dark mt-4">
            UI Kit (dev)
          </Link>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
