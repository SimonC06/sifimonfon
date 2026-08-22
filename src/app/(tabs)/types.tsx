import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Trash2 } from 'lucide-react-native';

import { ColorSwatchPicker, SESSION_TYPE_COLORS } from '@/components/ColorSwatchPicker';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import { createSessionType, deleteSessionType, listSessionTypes } from '@/data/repositories/sessionTypeRepository';

export default function TypesScreen() {
  const [types, setTypes] = useState<SessionType[]>([]);
  const [name, setName] = useState('');
  const [colorHex, setColorHex] = useState(SESSION_TYPE_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    setTypes(await listSessionTypes());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function handleAdd() {
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await createSessionType({ name: name.trim(), colorHex });
      setName('');
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteSessionType(id);
    await refresh();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <View className="px-4 pt-4 gap-3">
        <Text className="text-xl font-bold text-text dark:text-text-dark">Types de séance</Text>

        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nom (ex: Push, Legs...)"
          placeholderTextColor="#9A9CAA"
          className="h-12 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
        />
        <ColorSwatchPicker value={colorHex} onChange={setColorHex} />
        <Pressable
          onPress={handleAdd}
          disabled={submitting || !name.trim()}
          className="h-11 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center disabled:opacity-50">
          <Text className="text-onAccent dark:text-onAccent-dark font-semibold">Ajouter</Text>
        </Pressable>
      </View>

      <FlatList
        className="flex-1 mt-4"
        data={types}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-4 gap-2 pb-4"
        ListEmptyComponent={
          <Text className="text-muted dark:text-muted-dark text-center mt-8">
            Aucun type de séance. Ajoute-en un ci-dessus.
          </Text>
        }
        renderItem={({ item }) => (
          <View className="flex-row items-center justify-between bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg px-4 py-3">
            <View className="flex-row items-center gap-3">
              <View style={{ backgroundColor: item.colorHex }} className="w-5 h-5 rounded-full" />
              <Text className="text-text dark:text-text-dark">{item.name}</Text>
            </View>
            <Pressable onPress={() => handleDelete(item.id)} hitSlop={8}>
              <Trash2 size={20} color="#DC2626" />
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
