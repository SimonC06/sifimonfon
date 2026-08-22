import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { MapPin } from 'lucide-react-native';

import { BackHeader } from '@/components/BackHeader';
import { Button, Card, EmptyState, InlineAlert, ListRow, SwipeToDelete, TextField } from '@/components/ui';
import type { Gym } from '@/data/dto/gymDto';
import { createGym, deleteGym, listGyms } from '@/data/repositories/gymRepository';

export default function GymsSettingsScreen() {
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setGyms(await listGyms());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function handleAdd() {
    setError(null);
    if (!name.trim() || !city.trim()) return;
    setSubmitting(true);
    try {
      await createGym({ name: name.trim(), city: city.trim() });
      setName('');
      setCity('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteGym(id);
      await refresh();
    } catch {
      setError('Cette salle est utilisée par au moins une séance, impossible de la supprimer.');
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <BackHeader title="Salles de sport" />

        <Card className="gap-3">
          <TextField label="Nom" value={name} onChangeText={setName} placeholder="Basic-Fit" />
          <TextField label="Ville" value={city} onChangeText={setCity} placeholder="Lyon" />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title="Ajouter" onPress={handleAdd} loading={submitting} disabled={submitting || !name.trim() || !city.trim()} />
        </Card>

        {gyms.length === 0 ? (
          <EmptyState
            title="Aucune salle enregistrée"
            description="Ajoute-en une ci-dessus pour la retrouver dans l'onglet Séances."
            icon={<MapPin size={20} color="#6E7268" />}
          />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {gyms.map((gym, i) => (
              <SwipeToDelete key={gym.id} onDelete={() => handleDelete(gym.id)}>
                <ListRow title={gym.name} subtitle={gym.city} last={i === gyms.length - 1} />
              </SwipeToDelete>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
