import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react-native';

import { Button, Card, Chip, DayCell, EmptyState, ListRow, SwipeToDelete, TextField, WeekHeader } from '@/components/ui';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import {
  createWorkoutSession,
  deleteWorkoutSession,
  listWorkoutSessionsInRange,
} from '@/data/repositories/workoutSessionRepository';
import { sessionColors, type SessionColorKey } from '@/theme';
import { fullDateLabel, isSameDay, monthGridDays, monthLabel, toDateKey } from '@/lib/date';

function colorFor(key: SessionColorKey | undefined) {
  return key ? sessionColors[key].light : '#9BA093';
}

export default function CalendarScreen() {
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [sessionsByDate, setSessionsByDate] = useState<Map<string, WorkoutSession[]>>(new Map());
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const days = useMemo(() => monthGridDays(visibleMonth), [visibleMonth]);
  const typesById = useMemo(() => new Map(sessionTypes.map((t) => [t.id, t])), [sessionTypes]);

  const refreshSessions = useCallback(async () => {
    const start = toDateKey(days[0]);
    const end = toDateKey(days[days.length - 1]);
    const sessions = await listWorkoutSessionsInRange(start, end);
    const grouped = new Map<string, WorkoutSession[]>();
    for (const session of sessions) {
      const list = grouped.get(session.date) ?? [];
      list.push(session);
      grouped.set(session.date, list);
    }
    setSessionsByDate(grouped);
  }, [days]);

  useEffect(() => {
    listSessionTypes().then(setSessionTypes);
  }, []);

  useEffect(() => {
    refreshSessions();
  }, [refreshSessions]);

  useEffect(() => {
    if (!selectedTypeId && sessionTypes.length > 0) setSelectedTypeId(sessionTypes[0].id);
  }, [sessionTypes, selectedTypeId]);

  const selectedDateSessions = sessionsByDate.get(toDateKey(selectedDate)) ?? [];

  async function handleAddSession() {
    setSubmitting(true);
    try {
      await createWorkoutSession({ date: toDateKey(selectedDate), sessionTypeId: selectedTypeId, notes: notes.trim() });
      setNotes('');
      await refreshSessions();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteSession(id: string) {
    await deleteWorkoutSession(id);
    await refreshSessions();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <View className="flex-row items-center justify-between px-4 py-2">
        <Pressable onPress={() => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))} hitSlop={8}>
          <ChevronLeft size={24} color="#6E7268" />
        </Pressable>
        <Text className="font-semi text-lead text-text dark:text-text-dark">{monthLabel(visibleMonth)}</Text>
        <Pressable onPress={() => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} hitSlop={8}>
          <ChevronRight size={24} color="#6E7268" />
        </Pressable>
      </View>

      <View className="px-2">
        <WeekHeader />
        <View className="flex-row flex-wrap">
          {days.map((day) => {
            const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
            const daySessions = sessionsByDate.get(toDateKey(day)) ?? [];
            const dotColors = daySessions.map((s) => colorFor(s.sessionTypeId ? typesById.get(s.sessionTypeId)?.colorKey : undefined));

            return (
              <View key={toDateKey(day)} style={{ width: `${100 / 7}%` }} className="items-center py-0.5">
                <DayCell
                  day={day.getDate()}
                  dots={dotColors}
                  selected={isSameDay(day, selectedDate)}
                  today={isSameDay(day, new Date())}
                  muted={!isCurrentMonth}
                  onPress={() => setSelectedDate(day)}
                />
              </View>
            );
          })}
        </View>
      </View>

      <ScrollView className="flex-1 mt-2 px-4" contentContainerClassName="gap-4 pb-6">
        <Text className="font-semi text-lead text-text dark:text-text-dark">{fullDateLabel(selectedDate)}</Text>

        {selectedDateSessions.length === 0 ? (
          <EmptyState title="Aucune séance ce jour-là" icon={<Dumbbell size={20} color="#6E7268" />} />
        ) : (
          <Card padded={false} className="overflow-hidden">
            {selectedDateSessions.map((session, i) => {
              const type = session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined;
              return (
                <SwipeToDelete key={session.id} onDelete={() => handleDeleteSession(session.id)}>
                  <ListRow
                    title={type?.name ?? 'Sans type'}
                    subtitle={session.notes || undefined}
                    accentColor={colorFor(type?.colorKey)}
                    last={i === selectedDateSessions.length - 1}
                  />
                </SwipeToDelete>
              );
            })}
          </Card>
        )}

        {sessionTypes.length === 0 ? (
          <EmptyState
            title="Aucun type de séance"
            description="Crée-en un dans l'onglet Types pour pouvoir ajouter une séance."
          />
        ) : (
          <Card className="gap-3">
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
            <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Optionnel" />
            <Button title="Ajouter la séance" onPress={handleAddSession} disabled={submitting || !selectedTypeId} />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
