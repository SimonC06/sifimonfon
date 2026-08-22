import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scale } from 'lucide-react-native';

import { BarSparkline, Button, Card, EmptyState, InlineAlert, ListRow, SectionHeader, SwipeToDelete, TextField } from '@/components/ui';
import type { WeightEntry } from '@/data/dto/weightEntryDto';
import { deleteWeightEntry, listWeightEntries, setWeight } from '@/data/repositories/weightEntryRepository';
import { fromDateKey, fullDateLabel, toDateKey } from '@/lib/date';

export default function WeightScreen() {
  const [history, setHistory] = useState<WeightEntry[]>([]);
  const [weightInput, setWeightInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setError(null);
    const value = Number(weightInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) {
      setError('Poids invalide');
      return;
    }
    setSaving(true);
    try {
      await setWeight({ date: today, weightKg: value });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteWeightEntry(id);
    await refresh();
  }

  const sortedHistory = [...history].sort((a, b) => (a.date < b.date ? 1 : -1));
  const trend = [...history].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-14).map((e) => e.weightKg);

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <Text className="font-bold text-h1 text-text dark:text-text-dark">Poids du jour</Text>

        <Card className="gap-3">
          <TextField label="Poids" value={weightInput} onChangeText={setWeightInput} keyboardType="decimal-pad" suffix="kg" />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title="Enregistrer" onPress={handleSave} loading={saving} disabled={saving || !weightInput} />
        </Card>

        {trend.length >= 2 ? (
          <Card>
            <BarSparkline data={trend} />
          </Card>
        ) : null}

        <View>
          <SectionHeader title="Historique" />
          {sortedHistory.length === 0 ? (
            <EmptyState title="Aucun poids enregistré" description="Ton historique apparaîtra ici." icon={<Scale size={20} color="#6E7268" />} />
          ) : (
            <Card padded={false} className="overflow-hidden">
              {sortedHistory.map((entry, i) => (
                <SwipeToDelete key={entry.id} onDelete={() => handleDelete(entry.id)}>
                  <ListRow
                    title={`${entry.weightKg.toFixed(1)} kg`}
                    subtitle={fullDateLabel(fromDateKey(entry.date))}
                    last={i === sortedHistory.length - 1}
                  />
                </SwipeToDelete>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
