import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react-native';

import { Button, Card, Chip, EmptyState, InlineAlert, ListRow, SwipeToDelete, TextField } from '@/components/ui';
import type { Gym } from '@/data/dto/gymDto';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listGyms } from '@/data/repositories/gymRepository';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import {
  createWorkoutSession,
  deleteWorkoutSession,
  listAllWorkoutSessions,
} from '@/data/repositories/workoutSessionRepository';
import { sessionColors } from '@/theme';
import { addDays, fullDateLabel, isSameDay, toDateKey } from '@/lib/date';

export default function SeancesScreen() {
  const [date, setDate] = useState(() => new Date());
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setSessions(await listAllWorkoutSessions());
  }, []);

  useFocusEffect(
    useCallback(() => {
      listSessionTypes().then((types) => {
        setSessionTypes(types);
        setSelectedTypeId((current) => current ?? types[0]?.id ?? null);
      });
      listGyms().then(setGyms);
      refresh();
    }, [refresh])
  );

  const typesById = new Map(sessionTypes.map((t) => [t.id, t]));
  const gymsById = new Map(gyms.map((g) => [g.id, g]));

  async function handleAdd() {
    setError(null);
    setSubmitting(true);
    try {
      await createWorkoutSession({
        date: toDateKey(date),
        sessionTypeId: selectedTypeId,
        gymId: selectedGymId,
        notes: notes.trim(),
      });
      setNotes('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteWorkoutSession(id);
    await refresh();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <Text className="font-bold text-h1 text-text dark:text-text-dark">Séances</Text>

        {sessionTypes.length === 0 ? (
          <EmptyState
            title="Aucun type de séance"
            description="Crée-en un dans l'onglet Types pour pouvoir ajouter une séance."
          />
        ) : (
          <Card className="gap-3">
            <View className="flex-row items-center justify-between">
              <Pressable onPress={() => setDate((d) => addDays(d, -1))} hitSlop={8}>
                <ChevronLeft size={22} color="#6E7268" />
              </Pressable>
              <Text className="font-semi text-body text-text dark:text-text-dark">
                {isSameDay(date, new Date()) ? "Aujourd'hui" : fullDateLabel(date)}
              </Text>
              <Pressable onPress={() => setDate((d) => addDays(d, 1))} hitSlop={8}>
                <ChevronRight size={22} color="#6E7268" />
              </Pressable>
            </View>

            <View className="flex-row flex-wrap gap-2">
              {sessionTypes.map((type) => (
                <Chip
                  key={type.id}
                  label={type.name}
                  selected={selectedTypeId === type.id}
                  onPress={() => setSelectedTypeId(type.id)}
                  dotColor={sessionColors[type.colorKey].light}
                />
              ))}
            </View>

            {gyms.length > 0 ? (
              <View className="flex-row flex-wrap gap-2">
                <Chip label="Sans salle" selected={selectedGymId === null} onPress={() => setSelectedGymId(null)} />
                {gyms.map((gym) => (
                  <Chip
                    key={gym.id}
                    label={gym.name}
                    selected={selectedGymId === gym.id}
                    onPress={() => setSelectedGymId(gym.id)}
                  />
                ))}
              </View>
            ) : null}

            <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Optionnel" />
            {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
            <Button title="Ajouter la séance" onPress={handleAdd} loading={submitting} disabled={submitting || !selectedTypeId} />
          </Card>
        )}

        {sessions.length === 0 ? (
          <EmptyState title="Aucune séance" description="Ajoute ta première séance ci-dessus." icon={<Dumbbell size={20} color="#6E7268" />} />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {sessions.map((session, i) => {
              const type = session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined;
              const gym = session.gymId ? gymsById.get(session.gymId) : undefined;
              const subtitleParts = [fullDateLabel(new Date(session.date + 'T00:00:00'))];
              if (gym) subtitleParts.push(gym.name);
              if (session.notes) subtitleParts.push(session.notes);

              return (
                <SwipeToDelete key={session.id} onDelete={() => handleDelete(session.id)}>
                  <ListRow
                    title={type?.name ?? 'Sans type'}
                    subtitle={subtitleParts.join(' · ')}
                    accentColor={type ? sessionColors[type.colorKey].light : undefined}
                    last={i === sessions.length - 1}
                  />
                </SwipeToDelete>
              );
            })}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
