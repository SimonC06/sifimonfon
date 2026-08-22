import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Settings, Trash2 } from 'lucide-react-native';

import type { FoodEntry } from '@/data/dto/foodEntryDto';
import { createFoodEntry, deleteFoodEntry, listFoodEntriesForDate } from '@/data/repositories/foodEntryRepository';
import { getMyProfile, setProteinPerKg } from '@/data/repositories/profileRepository';
import { getLatestWeightEntry } from '@/data/repositories/weightEntryRepository';
import { addDays, fullDateLabel, isSameDay, toDateKey } from '@/lib/date';

export default function NutritionScreen() {
  const [date, setDate] = useState(() => new Date());
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [latestWeightKg, setLatestWeightKg] = useState<number | null>(null);
  const [proteinPerKg, setProteinPerKgState] = useState(1.8);
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [showRatioEditor, setShowRatioEditor] = useState(false);
  const [ratioInput, setRatioInput] = useState('1.8');

  const refreshEntries = useCallback(async () => {
    setEntries(await listFoodEntriesForDate(toDateKey(date)));
  }, [date]);

  useEffect(() => {
    refreshEntries();
  }, [refreshEntries]);

  useEffect(() => {
    getLatestWeightEntry().then((entry) => setLatestWeightKg(entry?.weightKg ?? null));
    getMyProfile().then((profile) => {
      setProteinPerKgState(profile.proteinPerKg);
      setRatioInput(String(profile.proteinPerKg));
    });
  }, []);

  const totalProtein = entries.reduce((sum, e) => sum + e.proteinGrams, 0);
  const target = latestWeightKg ? latestWeightKg * proteinPerKg : null;
  const progress = target ? Math.min(1, totalProtein / target) : 0;

  async function handleAddFood() {
    const proteinValue = Number(protein.replace(',', '.'));
    if (!name.trim() || Number.isNaN(proteinValue)) return;
    await createFoodEntry({ date: toDateKey(date), name: name.trim(), proteinGrams: proteinValue });
    setName('');
    setProtein('');
    await refreshEntries();
  }

  async function handleDeleteFood(id: string) {
    await deleteFoodEntry(id);
    await refreshEntries();
  }

  async function handleSaveRatio() {
    const value = Number(ratioInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) return;
    await setProteinPerKg(value);
    setProteinPerKgState(value);
    setShowRatioEditor(false);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-2" contentContainerClassName="pb-6">
        <View className="flex-row items-center justify-between mb-4">
          <Pressable onPress={() => setDate((d) => addDays(d, -1))} hitSlop={8}>
            <ChevronLeft size={24} color="#6B6D7A" />
          </Pressable>
          <Text className="text-lg font-bold text-text dark:text-text-dark">
            {isSameDay(date, new Date()) ? "Aujourd'hui" : fullDateLabel(date)}
          </Text>
          <View className="flex-row gap-3">
            <Pressable onPress={() => setDate((d) => addDays(d, 1))} hitSlop={8}>
              <ChevronRight size={24} color="#6B6D7A" />
            </Pressable>
            <Pressable onPress={() => setShowRatioEditor((v) => !v)} hitSlop={8}>
              <Settings size={22} color="#6B6D7A" />
            </Pressable>
          </View>
        </View>

        {showRatioEditor && (
          <View className="mb-4 gap-2 bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg p-4">
            <Text className="text-text dark:text-text-dark">Grammes de protéines par kg de poids de corps</Text>
            <TextInput
              value={ratioInput}
              onChangeText={setRatioInput}
              keyboardType="decimal-pad"
              className="h-11 px-4 rounded-lg bg-bg dark:bg-bg-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
            />
            <Pressable onPress={handleSaveRatio} className="h-10 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center">
              <Text className="text-onAccent dark:text-onAccent-dark font-semibold">Enregistrer</Text>
            </Pressable>
          </View>
        )}

        <View className="bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg p-4 mb-4">
          {target === null ? (
            <Text className="text-text dark:text-text-dark">
              Saisis ton poids dans l&apos;onglet Poids pour calculer ton objectif.
            </Text>
          ) : (
            <>
              <Text className="text-text dark:text-text-dark text-base font-semibold mb-2">
                {Math.round(totalProtein)} g / {Math.round(target)} g de protéines
              </Text>
              <View className="h-2 bg-border dark:bg-border-dark rounded-full overflow-hidden">
                <View style={{ width: `${progress * 100}%` }} className="h-full bg-accent dark:bg-accent-dark" />
              </View>
              <Text className="text-muted dark:text-muted-dark text-xs mt-2">
                Basé sur un poids de {latestWeightKg?.toFixed(1)} kg
              </Text>
            </>
          )}
        </View>

        {entries.length === 0 ? (
          <Text className="text-muted dark:text-muted-dark mb-4">Aucun aliment saisi ce jour-là.</Text>
        ) : (
          <View className="gap-2 mb-4">
            {entries.map((entry) => (
              <View
                key={entry.id}
                className="flex-row items-center justify-between bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg px-4 py-3">
                <View>
                  <Text className="text-text dark:text-text-dark font-medium">{entry.name}</Text>
                  <Text className="text-muted dark:text-muted-dark text-sm">{Math.round(entry.proteinGrams)} g de protéines</Text>
                </View>
                <Pressable onPress={() => handleDeleteFood(entry.id)} hitSlop={8}>
                  <Trash2 size={18} color="#DC2626" />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <View className="gap-2">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nom (ex: Blanc de poulet 150g)"
            placeholderTextColor="#9A9CAA"
            className="h-11 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
          />
          <TextInput
            value={protein}
            onChangeText={setProtein}
            placeholder="Protéines (g)"
            placeholderTextColor="#9A9CAA"
            keyboardType="decimal-pad"
            className="h-11 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
          />
          <Pressable
            onPress={handleAddFood}
            disabled={!name.trim() || !protein}
            className="h-11 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center disabled:opacity-50">
            <Text className="text-onAccent dark:text-onAccent-dark font-semibold">Ajouter</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
