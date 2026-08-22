import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Utensils } from 'lucide-react-native';

import { BackHeader } from '@/components/BackHeader';
import { Button, Card, EmptyState, InlineAlert, ListRow, SwipeToDelete, TextField } from '@/components/ui';
import type { FoodType } from '@/data/dto/foodTypeDto';
import { createFoodType, deleteFoodType, listFoodTypes } from '@/data/repositories/foodTypeRepository';

export default function FoodTypesSettingsScreen() {
  const [foodTypes, setFoodTypes] = useState<FoodType[]>([]);
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setFoodTypes(await listFoodTypes());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function handleAdd() {
    setError(null);
    const proteinValue = Number(protein.replace(',', '.'));
    if (!name.trim() || Number.isNaN(proteinValue)) {
      setError('Nom ou grammes de protéines invalide');
      return;
    }
    setSubmitting(true);
    try {
      await createFoodType({ name: name.trim(), proteinGrams: proteinValue });
      setName('');
      setProtein('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteFoodType(id);
    await refresh();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <BackHeader title="Types d'aliments" />

        <Card className="gap-3">
          <TextField label="Nom" value={name} onChangeText={setName} placeholder="Blanc de poulet 150g" />
          <TextField label="Protéines" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" suffix="g" />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title="Ajouter" onPress={handleAdd} loading={submitting} disabled={submitting || !name.trim() || !protein} />
        </Card>

        {foodTypes.length === 0 ? (
          <EmptyState
            title="Aucun aliment enregistré"
            description="Ajoute-en un ci-dessus pour le retrouver rapidement dans l'onglet Nutrition."
            icon={<Utensils size={20} color="#6E7268" />}
          />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {foodTypes.map((foodType, i) => (
              <SwipeToDelete key={foodType.id} onDelete={() => handleDelete(foodType.id)}>
                <ListRow
                  title={foodType.name}
                  subtitle={`${Math.round(foodType.proteinGrams)} g de protéines`}
                  last={i === foodTypes.length - 1}
                />
              </SwipeToDelete>
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
