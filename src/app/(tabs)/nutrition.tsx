import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronLeft, ChevronRight, Minus, Plus, Utensils } from 'lucide-react-native';

import { PageTitle } from '@/components/PageTitle';
import { Button, Card, EmptyState, GoalCard, InlineAlert, ListRow, SectionHeader, Segmented, SwipeToDelete, TextField } from '@/components/ui';
import type { FoodEntry } from '@/data/dto/foodEntryDto';
import type { FoodType } from '@/data/dto/foodTypeDto';
import { createFoodEntry, deleteFoodEntry, listFoodEntriesForDate, updateFoodEntryQuantity } from '@/data/repositories/foodEntryRepository';
import { listFoodTypes } from '@/data/repositories/foodTypeRepository';
import { getMyProfile } from '@/data/repositories/profileRepository';
import type { WeightEntry } from '@/data/dto/weightEntryDto';
import { listWeightEntries } from '@/data/repositories/weightEntryRepository';
import { addDays, fullDateLabel, isSameDay, toDateKey } from '@/lib/date';
import { guessMealForNow, MEAL_LABELS, MEAL_SHORT_LABELS, MEALS, type Meal } from '@/lib/meals';

function FavoriteFoodRow({
  foodType,
  onAdd,
  last,
}: {
  foodType: FoodType;
  onAdd: (foodType: FoodType, quantity: number) => void;
  last?: boolean;
}) {
  const [quantity, setQuantity] = useState(1);

  return (
    <ListRow
      title={foodType.name}
      subtitle={`${Math.round(foodType.proteinGrams)} g / unité`}
      last={last}
      right={
        <View className="flex-row items-center gap-2">
          <View className="flex-row items-center gap-1">
            <Pressable
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              hitSlop={8}
              className="h-8 w-8 items-center justify-center rounded-lg bg-surface-alt dark:bg-surface-alt-dark active:opacity-70">
              <Minus size={16} color="#6E7268" />
            </Pressable>
            <Text className="font-mono-bold text-body text-text dark:text-text-dark w-5 text-center">{quantity}</Text>
            <Pressable
              onPress={() => setQuantity((q) => q + 1)}
              hitSlop={8}
              className="h-8 w-8 items-center justify-center rounded-lg bg-surface-alt dark:bg-surface-alt-dark active:opacity-70">
              <Plus size={16} color="#6E7268" />
            </Pressable>
          </View>
          <Button
            title="Ajouter"
            size="sm"
            variant="secondary"
            onPress={() => {
              onAdd(foodType, quantity);
              setQuantity(1);
            }}
          />
        </View>
      }
    />
  );
}

const MEAL_ORDER: Meal[] = ['breakfast', 'lunch', 'snack', 'dinner', 'extra'];

export default function NutritionScreen() {
  const [date, setDate] = useState(() => new Date());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [foodTypes, setFoodTypes] = useState<FoodType[]>([]);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [proteinPerKg, setProteinPerKgState] = useState(1.8);
  const [meal, setMeal] = useState<Meal>(() => guessMealForNow());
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
      listWeightEntries().then(setWeightEntries);
      getMyProfile().then((profile) => setProteinPerKgState(profile.proteinPerKg));
      listFoodTypes().then(setFoodTypes);
    }, [])
  );

  const totalProtein = entries.reduce((sum, e) => sum + e.proteinGrams, 0);
  const weightAsOfDate = useMemo(() => {
    const dateKey = toDateKey(date);
    return [...weightEntries]
      .filter((e) => e.date <= dateKey)
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .at(-1);
  }, [weightEntries, date]);
  const target = weightAsOfDate ? Math.round(weightAsOfDate.weightKg * proteinPerKg) : null;

  const entriesByMeal = useMemo(() => {
    const map = new Map<Meal, FoodEntry[]>();
    for (const e of entries) {
      const list = map.get(e.meal) ?? [];
      list.push(e);
      map.set(e.meal, list);
    }
    return map;
  }, [entries]);

  async function handleAddFavorite(foodType: FoodType, quantity: number) {
    setError(null);
    try {
      const existing = entries.find((e) => e.foodTypeId === foodType.id && e.meal === meal);
      if (existing) {
        const newQuantity = existing.quantity + quantity;
        await updateFoodEntryQuantity(existing.id, newQuantity, foodType.proteinGrams * newQuantity);
      } else {
        await createFoodEntry({
          date: toDateKey(date),
          name: foodType.name,
          proteinGrams: foodType.proteinGrams * quantity,
          meal,
          quantity,
          foodTypeId: foodType.id,
        });
      }
      await refreshEntries();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    }
  }

  async function handleAddFood() {
    setError(null);
    const proteinValue = Number(protein.replace(',', '.'));
    if (!name.trim() || Number.isNaN(proteinValue)) {
      setError('Aliment ou grammes de protéines invalide');
      return;
    }
    setSubmitting(true);
    try {
      await createFoodEntry({
        date: toDateKey(date),
        name: name.trim(),
        proteinGrams: proteinValue,
        meal,
        quantity: 1,
        foodTypeId: null,
      });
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
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <PageTitle>Nutrition</PageTitle>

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
          <GoalCard
            title="Protéines"
            value={Math.round(totalProtein)}
            goal={target}
            footer={
              entries.length > 0 ? (
                <View className="flex-row flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-border dark:border-border-dark">
                  {MEAL_ORDER.filter((m) => entriesByMeal.has(m)).map((m) => (
                    <Text key={m} className="font-mono text-caption text-muted dark:text-muted-dark">
                      {MEAL_LABELS[m]}{' '}
                      <Text className="font-mono-bold text-text dark:text-text-dark">
                        {Math.round(entriesByMeal.get(m)!.reduce((s, e) => s + e.proteinGrams, 0))} g
                      </Text>
                    </Text>
                  ))}
                </View>
              ) : undefined
            }
          />
        )}

        <View>
          <SectionHeader title="Repas" />
          <Segmented options={MEALS.map((m) => MEAL_SHORT_LABELS[m])} value={MEAL_SHORT_LABELS[meal]} onChange={(label) => {
            const found = MEALS.find((m) => MEAL_SHORT_LABELS[m] === label);
            if (found) setMeal(found);
          }} />
        </View>

        {entries.length === 0 ? (
          <EmptyState title="Aucun aliment saisi" description="Ajoute ton premier aliment ci-dessous." icon={<Utensils size={20} color="#6E7268" />} />
        ) : (
          <View className="gap-4">
            {MEAL_ORDER.filter((m) => entriesByMeal.has(m)).map((m) => {
              const mealEntries = entriesByMeal.get(m)!;
              return (
                <View key={m}>
                  <Text className="font-mono text-micro uppercase tracking-[1.4px] text-muted dark:text-muted-dark mb-1.5">
                    {MEAL_LABELS[m]}
                  </Text>
                  <Card padded={false} className="overflow-hidden">
                    {mealEntries.map((entry, i) => (
                      <SwipeToDelete key={entry.id} onDelete={() => handleDeleteFood(entry.id)}>
                        <ListRow
                          title={entry.quantity > 1 ? `${entry.name} ×${entry.quantity}` : entry.name}
                          subtitle={`${Math.round(entry.proteinGrams)} g de protéines`}
                          last={i === mealEntries.length - 1}
                        />
                      </SwipeToDelete>
                    ))}
                  </Card>
                </View>
              );
            })}
          </View>
        )}

        {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}

        {foodTypes.length > 0 ? (
          <View>
            <SectionHeader title="Aliments favoris" />
            <Card padded={false} className="overflow-hidden">
              {foodTypes.map((foodType, i) => (
                <FavoriteFoodRow
                  key={foodType.id}
                  foodType={foodType}
                  onAdd={handleAddFavorite}
                  last={i === foodTypes.length - 1}
                />
              ))}
            </Card>
          </View>
        ) : null}

        <View>
          <SectionHeader title="Autre aliment" />
          <Card className="gap-3">
            <TextField label="Aliment" value={name} onChangeText={setName} placeholder="Blanc de poulet 150g" />
            <TextField label="Protéines" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" suffix="g" />
            <Button title="Ajouter" onPress={handleAddFood} loading={submitting} disabled={submitting || !name.trim() || !protein} />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
