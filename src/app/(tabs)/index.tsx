import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react-native';

import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import {
  createWorkoutSession,
  deleteWorkoutSession,
  listWorkoutSessionsInRange,
} from '@/data/repositories/workoutSessionRepository';
import { fullDateLabel, isSameDay, monthGridDays, monthLabel, toDateKey, weekdayLabel } from '@/lib/date';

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
          <ChevronLeft size={24} color="#6B6D7A" />
        </Pressable>
        <Text className="text-lg font-bold text-text dark:text-text-dark">{monthLabel(visibleMonth)}</Text>
        <Pressable onPress={() => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} hitSlop={8}>
          <ChevronRight size={24} color="#6B6D7A" />
        </Pressable>
      </View>

      <View className="flex-row px-2">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Text key={i} className="flex-1 text-center text-xs text-muted dark:text-muted-dark">
            {weekdayLabel(i)}
          </Text>
        ))}
      </View>

      <View className="flex-row flex-wrap px-2">
        {days.map((day) => {
          const isCurrentMonth = day.getMonth() === visibleMonth.getMonth();
          const isSelected = isSameDay(day, selectedDate);
          const daySessions = sessionsByDate.get(toDateKey(day)) ?? [];
          const dotColors = daySessions
            .map((s) => (s.sessionTypeId ? typesById.get(s.sessionTypeId)?.colorHex : undefined))
            .filter(Boolean) as string[];

          return (
            <Pressable
              key={toDateKey(day)}
              onPress={() => setSelectedDate(day)}
              style={{ width: `${100 / 7}%` }}
              className="aspect-square items-center justify-center py-1">
              <View
                className={`w-9 h-9 rounded-full items-center justify-center ${isSelected ? 'bg-accent dark:bg-accent-dark' : ''}`}>
                <Text
                  className={
                    isSelected
                      ? 'text-onAccent dark:text-onAccent-dark'
                      : isCurrentMonth
                        ? 'text-text dark:text-text-dark'
                        : 'text-muted dark:text-muted-dark opacity-40'
                  }>
                  {day.getDate()}
                </Text>
              </View>
              <View className="flex-row gap-0.5 h-1.5 mt-0.5">
                {dotColors.slice(0, 3).map((hex, i) => (
                  <View key={i} style={{ backgroundColor: hex }} className="w-1.5 h-1.5 rounded-full" />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <ScrollView className="flex-1 mt-2 px-4">
        <Text className="text-base font-semibold text-text dark:text-text-dark mb-2">{fullDateLabel(selectedDate)}</Text>

        {selectedDateSessions.length === 0 ? (
          <Text className="text-muted dark:text-muted-dark mb-4">Aucune séance ce jour-là.</Text>
        ) : (
          <View className="gap-2 mb-4">
            {selectedDateSessions.map((session) => {
              const type = session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined;
              return (
                <View
                  key={session.id}
                  className="flex-row items-center justify-between bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-lg px-4 py-3">
                  <View className="flex-row items-center gap-3 flex-1">
                    <View style={{ backgroundColor: type?.colorHex ?? '#9E9E9E' }} className="w-3 h-3 rounded-full" />
                    <View className="flex-1">
                      <Text className="text-text dark:text-text-dark font-medium">{type?.name ?? 'Sans type'}</Text>
                      {session.notes ? (
                        <Text className="text-muted dark:text-muted-dark text-sm">{session.notes}</Text>
                      ) : null}
                    </View>
                  </View>
                  <Pressable onPress={() => handleDeleteSession(session.id)} hitSlop={8}>
                    <Trash2 size={18} color="#DC2626" />
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {sessionTypes.length === 0 ? (
          <Text className="text-muted dark:text-muted-dark mb-4">
            Crée d&apos;abord un type de séance dans l&apos;onglet Types.
          </Text>
        ) : (
          <View className="gap-3 mb-6">
            <View className="flex-row flex-wrap gap-2">
              {sessionTypes.map((type) => (
                <Pressable
                  key={type.id}
                  onPress={() => setSelectedTypeId(type.id)}
                  style={{ borderColor: type.colorHex }}
                  className={`px-3 py-1.5 rounded-full border-2 ${selectedTypeId === type.id ? '' : 'opacity-50'}`}>
                  <Text className="text-text dark:text-text-dark text-sm">{type.name}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Notes (optionnel)"
              placeholderTextColor="#9A9CAA"
              className="h-11 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
            />
            <Pressable
              onPress={handleAddSession}
              disabled={submitting || !selectedTypeId}
              className="h-11 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center disabled:opacity-50">
              <Text className="text-onAccent dark:text-onAccent-dark font-semibold">Ajouter la séance</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
