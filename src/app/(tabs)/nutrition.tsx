import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronLeft, ChevronRight, Utensils } from 'lucide-react-native';

import { Button, Card, Chip, EmptyState, GoalCard, InlineAlert, ListRow, SwipeToDelete, TextField } from '@/components/ui';
import type { FoodEntry } from '@/data/dto/foodEntryDto';
import type { FoodType } from '@/data/dto/foodTypeDto';
import { createFoodEntry, deleteFoodEntry, listFoodEntriesForDate } from '@/data/repositories/foodEntryRepository';
import { listFoodTypes } from '@/data/repositories/foodTypeRepository';
import { getMyProfile } from '@/data/repositories/profileRepository';
import { getLatestWeightEntry } from '@/data/repositories/weightEntryRepository';
import { addDays, fullDateLabel, isSameDay, toDateKey } from '@/lib/date';

export default function NutritionScreen() {
  const [date, setDate] = useState(() => new Date());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [foodTypes, setFoodTypes] = useState<FoodType[]>([]);
  const [latestWeightKg, setLatestWeightKg] = useState<number | null>(null);
  const [proteinPerKg, setProteinPerKgState] = useState(1.8);
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshEntries = useCallback(async () => {
    setEntries(await listFoodEntriesForDate(toDateKey(date)));
  }, [date]);

  useEffect(() => {
    refreshEntries();
  }, [refreshEntries]);

  useFocusEffect(
    useCallback(() => {
      getLatestWeightEntry().then((entry) => setLatestWeightKg(entry?.weightKg ?? null));
      getMyProfile().then((profile) => setProteinPerKgState(profile.proteinPerKg));
      listFoodTypes().then(setFoodTypes);
    }, [])
  );

  function handlePickFoodType(foodType: FoodType) {
    setName(foodType.name);
    setProtein(String(foodType.proteinGrams));
  }

  const totalProtein = entries.reduce((sum, e) => sum + e.proteinGrams, 0);
  const target = latestWeightKg ? Math.round(latestWeightKg * proteinPerKg) : null;

  async function handleAddFood() {
    setError(null);
    const proteinValue = Number(protein.replace(',', '.'));
    if (!name.trim() || Number.isNaN(proteinValue)) {
      setError('Aliment ou grammes de protéines invalide');
      return;
    }
    setSubmitting(true);
    try {
      await createFoodEntry({ date: toDateKey(date), name: name.trim(), proteinGrams: proteinValue });
      setName('');
      setProtein('');
      await refreshEntries();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteFood(id: string) {
    await deleteFoodEntry(id);
    await refreshEntries();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-2" contentContainerClassName="pb-6 gap-4">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => setDate((d) => addDays(d, -1))} hitSlop={8}>
            <ChevronLeft size={24} color="#6E7268" />
          </Pressable>
          <Text className="font-semi text-lead text-text dark:text-text-dark">
            {isSameDay(date, new Date()) ? "Aujourd'hui" : fullDateLabel(date)}
          </Text>
          <Pressable onPress={() => setDate((d) => addDays(d, 1))} hitSlop={8}>
            <ChevronRight size={24} color="#6E7268" />
          </Pressable>
        </View>

        {target === null ? (
          <Card>
            <Text className="text-text dark:text-text-dark">
              Saisis ton poids dans l&apos;onglet Poids pour calculer ton objectif.
            </Text>
          </Card>
        ) : (
          <GoalCard title="Protéines" value={Math.round(totalProtein)} goal={target} />
        )}

        {entries.length === 0 ? (
          <EmptyState title="Aucun aliment saisi" description="Ajoute ton premier aliment ci-dessous." icon={<Utensils size={20} color="#6E7268" />} />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {entries.map((entry, i) => (
              <SwipeToDelete key={entry.id} onDelete={() => handleDeleteFood(entry.id)}>
                <ListRow
                  title={entry.name}
                  subtitle={`${Math.round(entry.proteinGrams)} g de protéines`}
                  last={i === entries.length - 1}
                />
              </SwipeToDelete>
            ))}
          </Card>
        )}

        <Card className="gap-3">
          {foodTypes.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {foodTypes.map((foodType) => (
                <Chip key={foodType.id} label={foodType.name} onPress={() => handlePickFoodType(foodType)} />
              ))}
            </View>
          ) : null}
          <TextField label="Aliment" value={name} onChangeText={setName} placeholder="Blanc de poulet 150g" />
          <TextField label="Protéines" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" suffix="g" />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title="Ajouter" onPress={handleAddFood} loading={submitting} disabled={submitting || !name.trim() || !protein} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
