import { useCallback, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import { BackHeader } from '@/components/BackHeader';
import { Button, Card, ColorPicker, EmptyState, InlineAlert, ListRow, SwipeToDelete, TextField } from '@/components/ui';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import { createSessionType, deleteSessionType, listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import { useSessionColor, type SessionColorKey } from '@/theme';

function TypeRow({ type, onDelete, last }: { type: SessionType; onDelete: () => void; last?: boolean }) {
  const color = useSessionColor(type.colorKey);
  return (
    <SwipeToDelete onDelete={onDelete}>
      <ListRow title={type.name} accentColor={color} last={last} />
    </SwipeToDelete>
  );
}

export default function SessionTypesSettingsScreen() {
  const [types, setTypes] = useState<SessionType[]>([]);
  const [name, setName] = useState('');
  const [colorKey, setColorKey] = useState<SessionColorKey>('orange');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setTypes(await listSessionTypes());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  async function handleAdd() {
    setError(null);
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      await createSessionType({ name: name.trim(), colorKey });
      setName('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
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
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <BackHeader title="Types de séance" />

        <Card className="gap-3">
          <TextField label="Nom" value={name} onChangeText={setName} placeholder="Push, Legs..." />
          <ColorPicker value={colorKey} onChange={setColorKey} />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title="Ajouter" onPress={handleAdd} loading={submitting} disabled={submitting || !name.trim()} />
        </Card>

        {types.length === 0 ? (
          <EmptyState
            title="Aucun type de séance"
            description="Ajoute-en un ci-dessus pour commencer."
            icon={<Dumbbell size={20} color="#6E7268" />}
          />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {types.map((type, i) => (
              <TypeRow key={type.id} type={type} onDelete={() => handleDelete(type.id)} last={i === types.length - 1} />
            ))}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
