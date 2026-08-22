import { useCallback, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useFocusEffect } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { Button, Card, EmptyState, InlineAlert, ListRow, SectionHeader, SwipeToDelete, TextField } from '@/components/ui';
import { signOut } from '@/data/repositories/authRepository';
import type { Gym } from '@/data/dto/gymDto';
import { createGym, deleteGym, listGyms } from '@/data/repositories/gymRepository';
import { getMyProfile, setProteinPerKg } from '@/data/repositories/profileRepository';

export default function SettingsScreen() {
  const [ratioInput, setRatioInput] = useState('1.8');
  const [saved, setSaved] = useState(false);
  const [ratioSaving, setRatioSaving] = useState(false);
  const [ratioError, setRatioError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const [gyms, setGyms] = useState<Gym[]>([]);
  const [gymName, setGymName] = useState('');
  const [gymCity, setGymCity] = useState('');
  const [addingGym, setAddingGym] = useState(false);
  const [gymError, setGymError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getMyProfile().then((profile) => setRatioInput(String(profile.proteinPerKg)));
      listGyms().then(setGyms);
    }, [])
  );

  async function handleSaveRatio() {
    setRatioError(null);
    const value = Number(ratioInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) {
      setRatioError('Ratio invalide');
      return;
    }
    setRatioSaving(true);
    try {
      await setProteinPerKg(value);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (e) {
      setRatioError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setRatioSaving(false);
    }
  }

  async function handleAddGym() {
    setGymError(null);
    if (!gymName.trim() || !gymCity.trim()) return;
    setAddingGym(true);
    try {
      await createGym({ name: gymName.trim(), city: gymCity.trim() });
      setGymName('');
      setGymCity('');
      setGyms(await listGyms());
    } catch (e) {
      setGymError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setAddingGym(false);
    }
  }

  async function handleDeleteGym(id: string) {
    await deleteGym(id);
    setGyms(await listGyms());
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
            {ratioError ? <InlineAlert tone="danger">{ratioError}</InlineAlert> : null}
            <Button title={saved ? 'Enregistré ✓' : 'Enregistrer'} onPress={handleSaveRatio} loading={ratioSaving} />
          </Card>
        </View>

        <View>
          <SectionHeader title="Mes salles de sport" />
          <Card className="gap-3">
            <TextField label="Nom" value={gymName} onChangeText={setGymName} placeholder="Basic-Fit" />
            <TextField label="Ville" value={gymCity} onChangeText={setGymCity} placeholder="Lyon" />
            {gymError ? <InlineAlert tone="danger">{gymError}</InlineAlert> : null}
            <Button
              title="Ajouter"
              onPress={handleAddGym}
              loading={addingGym}
              disabled={addingGym || !gymName.trim() || !gymCity.trim()}
            />
          </Card>

          {gyms.length === 0 ? (
            <EmptyState
              title="Aucune salle enregistrée"
              description="Ajoute-en une ci-dessus pour la retrouver dans l'onglet Séances."
              icon={<MapPin size={20} color="#6E7268" />}
            />
          ) : (
            <Card padded={false} className="overflow-hidden mt-3">
              {gyms.map((gym, i) => (
                <SwipeToDelete key={gym.id} onDelete={() => handleDeleteGym(gym.id)}>
                  <ListRow title={gym.name} subtitle={gym.city} last={i === gyms.length - 1} />
                </SwipeToDelete>
              ))}
            </Card>
          )}
        </View>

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
