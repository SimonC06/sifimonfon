import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut } from 'lucide-react-native';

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
        <Text className="text-xl font-bold text-text dark:text-text-dark">Réglages</Text>

        <View className="gap-2">
          <Text className="text-text dark:text-text-dark font-semibold">Objectif protéines</Text>
          <Text className="text-muted dark:text-muted-dark text-sm mb-1">
            Grammes de protéines par kg de poids de corps, utilisé pour calculer ton objectif journalier.
          </Text>
          <View className="flex-row gap-2">
            <TextInput
              value={ratioInput}
              onChangeText={setRatioInput}
              keyboardType="decimal-pad"
              className="flex-1 h-11 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
            />
            <Pressable
              onPress={handleSaveRatio}
              className="px-4 h-11 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center">
              <Text className="text-onAccent dark:text-onAccent-dark font-semibold">
                {saved ? 'Enregistré ✓' : 'Enregistrer'}
              </Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={handleSignOut}
          disabled={signingOut}
          className="h-11 rounded-lg border border-danger dark:border-danger-dark flex-row items-center justify-center gap-2 disabled:opacity-50">
          <LogOut size={18} color="#DC2626" />
          <Text className="text-danger dark:text-danger-dark font-semibold">Se déconnecter</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
