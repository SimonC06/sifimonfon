import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2 } from 'lucide-react-native';

import type { WeightEntry } from '@/data/dto/weightEntryDto';
import { deleteWeightEntry, listWeightEntries, setWeight } from '@/data/repositories/weightEntryRepository';
import { fromDateKey, fullDateLabel, toDateKey } from '@/lib/date';

export default function WeightScreen() {
  const [history, setHistory] = useState<WeightEntry[]>([]);
  const [weightInput, setWeightInput] = useState('');
  const [saving, setSaving] = useState(false);

  const today = toDateKey(new Date());

  const refresh = useCallback(async () => {
    const entries = await listWeightEntries();
    setHistory(entries);
    const todayEntry = entries.find((e) => e.date === today);
    if (todayEntry) setWeightInput(String(todayEntry.weightKg));
  }, [today]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleSave() {
    const value = Number(weightInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) return;
    setSaving(true);
    try {
      await setWeight({ date: today, weightKg: value });
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteWeightEntry(id);
    await refresh();
  }

  const sortedHistory = [...history].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6">
        <Text className="text-xl font-bold text-text dark:text-text-dark mb-3">Poids du jour</Text>

        <View className="flex-row gap-2 mb-6">
          <TextInput
            value={weightInput}
            onChangeText={setWeightInput}
            placeholder="Poids (kg)"
            placeholderTextColor="#9A9CAA"
            keyboardType="decimal-pad"
            className="flex-1 h-11 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
          />
          <Pressable
            onPress={handleSave}
            disabled={saving || !weightInput}
            className="px-4 h-11 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center disabled:opacity-50">
            <Text className="text-onAccent dark:text-onAccent-dark font-semibold">Enregistrer</Text>
          </Pressable>
        </View>

        <Text className="text-xl font-bold text-text dark:text-text-dark mb-3">Historique</Text>

        {sortedHistory.length === 0 ? (
          <Text className="text-muted dark:text-muted-dark">Aucun poids enregistré pour le moment.</Text>
        ) : (
          <View className="gap-2">
            {sortedHistory.map((entry) => (
              <View
                key={entry.id}
                className="flex-row items-center justify-between bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg px-4 py-3">
                <View>
                  <Text className="text-muted dark:text-muted-dark text-sm">{fullDateLabel(fromDateKey(entry.date))}</Text>
                  <Text className="text-text dark:text-text-dark font-semibold">{entry.weightKg.toFixed(1)} kg</Text>
                </View>
                <Pressable onPress={() => handleDelete(entry.id)} hitSlop={8}>
                  <Trash2 size={18} color="#DC2626" />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
