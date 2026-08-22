import { useCallback, useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import { DatePickerField } from '@/components/DatePickerField';
import { PageTitle } from '@/components/PageTitle';
import { BarSparkline, Card, DayCell, EmptyState, GoalCard, ListRow, SectionHeader, StatCard, WeekHeader } from '@/components/ui';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WeightEntry } from '@/data/dto/weightEntryDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listFoodEntriesForDate } from '@/data/repositories/foodEntryRepository';
import { getMyProfile } from '@/data/repositories/profileRepository';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import { listWeightEntries } from '@/data/repositories/weightEntryRepository';
import { getFirstWorkoutSessionDate, listWorkoutSessionsInRange } from '@/data/repositories/workoutSessionRepository';
import { sessionColors, type SessionColorKey } from '@/theme';
import { addDays, fromDateKey, fullDateLabel, isSameDay, startOfWeek, toDateKey } from '@/lib/date';

function colorFor(key: SessionColorKey | undefined) {
  return key ? sessionColors[key].light : '#9BA093';
}

export default function DashboardScreen() {
  const [date, setDate] = useState(() => new Date());
  const [proteinConsumed, setProteinConsumed] = useState(0);
  const [proteinPerKg, setProteinPerKg] = useState(1.8);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [sessionsInRange, setSessionsInRange] = useState<WorkoutSession[]>([]);
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [firstSessionDate, setFirstSessionDate] = useState<Date | null>(null);

  const dateKey = toDateKey(date);

  useFocusEffect(
    useCallback(() => {
      const start = toDateKey(addDays(date, -59));

      listFoodEntriesForDate(dateKey).then((entries) => setProteinConsumed(entries.reduce((s, e) => s + e.proteinGrams, 0)));
      getMyProfile().then((profile) => setProteinPerKg(profile.proteinPerKg));
      listWeightEntries().then(setWeightEntries);
      listSessionTypes().then(setSessionTypes);
      listWorkoutSessionsInRange(start, dateKey).then(setSessionsInRange);
      getFirstWorkoutSessionDate().then((d) => setFirstSessionDate(d ? fromDateKey(d) : null));
    }, [dateKey, date])
  );

  const typesById = useMemo(() => new Map(sessionTypes.map((t) => [t.id, t])), [sessionTypes]);

  const { latestWeightKg, weightDelta, weightTrend, proteinGoal } = useMemo(() => {
    const sorted = [...weightEntries].sort((a, b) => (a.date < b.date ? -1 : 1)).filter((e) => e.date <= dateKey);
    const latest = sorted.at(-1) ?? null;
    const previous = sorted.at(-2) ?? null;
    return {
      latestWeightKg: latest?.weightKg ?? null,
      weightDelta: latest && previous ? latest.weightKg - previous.weightKg : null,
      weightTrend: sorted.slice(-14).map((e) => e.weightKg),
      proteinGoal: latest ? Math.round(latest.weightKg * proteinPerKg) : null,
    };
  }, [weightEntries, dateKey, proteinPerKg]);

  const { sessionsThisMonth, weekDates, weekSessions, recentSessions } = useMemo(() => {
    const monthPrefix = dateKey.slice(0, 7);
    const weekStart = startOfWeek(date);
    const dates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    const byDate = new Map<string, WorkoutSession[]>();
    for (const s of sessionsInRange) {
      const list = byDate.get(s.date) ?? [];
      list.push(s);
      byDate.set(s.date, list);
    }
    const weekMap = new Map<string, WorkoutSession[]>();
    for (const d of dates) {
      const key = toDateKey(d);
      weekMap.set(key, byDate.get(key) ?? []);
    }

    return {
      sessionsThisMonth: sessionsInRange.filter((s) => s.date.startsWith(monthPrefix)).length,
      weekDates: dates,
      weekSessions: weekMap,
      recentSessions: [...sessionsInRange].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5),
    };
  }, [sessionsInRange, dateKey, date]);

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <PageTitle>Dashboard</PageTitle>

        <Card>
          <DatePickerField date={date} onChange={setDate} minDate={firstSessionDate ?? undefined} />
        </Card>

        {proteinGoal === null ? (
          <Card>
            <Text className="text-text dark:text-text-dark">
              Saisis un poids dans l&apos;onglet Poids pour suivre l&apos;objectif protéines.
            </Text>
          </Card>
        ) : (
          <GoalCard title="Protéines" value={Math.round(proteinConsumed)} goal={proteinGoal} />
        )}

        <View className="flex-row gap-2">
          <StatCard
            label="Poids"
            value={latestWeightKg ? latestWeightKg.toFixed(1) : '—'}
            unit="kg"
            delta={
              weightDelta === null
                ? undefined
                : {
                    text: `${weightDelta > 0 ? '+' : ''}${weightDelta.toFixed(1)} kg`,
                    direction: weightDelta < 0 ? 'down' : weightDelta > 0 ? 'up' : 'neutral',
                  }
            }
          />
          <StatCard label="Séances" value={String(sessionsThisMonth)} unit="ce mois" />
        </View>

        {weightTrend.length >= 2 ? (
          <Card>
            <SectionHeader title="Tendance du poids" />
            <BarSparkline data={weightTrend} />
          </Card>
        ) : null}

        <View>
          <SectionHeader title="Semaine" />
          <Card>
            <WeekHeader />
            <View className="flex-row justify-between">
              {weekDates.map((day) => {
                const sessions = weekSessions.get(toDateKey(day)) ?? [];
                const dots = sessions.map((s) => colorFor(s.sessionTypeId ? typesById.get(s.sessionTypeId)?.colorKey : undefined));
                return (
                  <DayCell
                    key={toDateKey(day)}
                    day={day.getDate()}
                    dots={dots}
                    selected={isSameDay(day, date)}
                    today={isSameDay(day, new Date())}
                  />
                );
              })}
            </View>
          </Card>
        </View>

        <View>
          <SectionHeader title="Séances récentes" />
          {recentSessions.length === 0 ? (
            <EmptyState title="Aucune séance récente" description="Ajoute ta première séance dans l'onglet Séances." icon={<Dumbbell size={20} color="#6E7268" />} />
          ) : (
            <Card padded={false} className="overflow-hidden">
              {recentSessions.map((session, i) => {
                const type = session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined;
                return (
                  <ListRow
                    key={session.id}
                    title={type?.name ?? 'Sans type'}
                    subtitle={fullDateLabel(new Date(session.date + 'T00:00:00'))}
                    accentColor={colorFor(type?.colorKey)}
                    last={i === recentSessions.length - 1}
                  />
                );
              })}
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
