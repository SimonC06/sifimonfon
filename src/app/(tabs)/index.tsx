import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Dumbbell } from 'lucide-react-native';

import { BarSparkline, Card, DayCell, EmptyState, GoalCard, ListRow, SectionHeader, StatCard, WeekHeader } from '@/components/ui';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listFoodEntriesForDate } from '@/data/repositories/foodEntryRepository';
import { getMyProfile } from '@/data/repositories/profileRepository';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import { listWeightEntries } from '@/data/repositories/weightEntryRepository';
import { listWorkoutSessionsInRange } from '@/data/repositories/workoutSessionRepository';
import { sessionColors, type SessionColorKey } from '@/theme';
import { addDays, fullDateLabel, isSameDay, startOfWeek, toDateKey } from '@/lib/date';

function colorFor(key: SessionColorKey | undefined) {
  return key ? sessionColors[key].light : '#9BA093';
}

export default function DashboardScreen() {
  const [proteinToday, setProteinToday] = useState(0);
  const [proteinGoal, setProteinGoal] = useState<number | null>(null);
  const [latestWeightKg, setLatestWeightKg] = useState<number | null>(null);
  const [weightDelta, setWeightDelta] = useState<number | null>(null);
  const [weightTrend, setWeightTrend] = useState<number[]>([]);
  const [sessionsThisMonth, setSessionsThisMonth] = useState(0);
  const [weekSessions, setWeekSessions] = useState<Map<string, WorkoutSession[]>>(new Map());
  const [recentSessions, setRecentSessions] = useState<WorkoutSession[]>([]);
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);

  useFocusEffect(
    useCallback(() => {
      const today = new Date();
      const todayKey = toDateKey(today);
      const weekStart = startOfWeek(today);
      const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
      const rangeStart = toDateKey(addDays(today, -59));

      listFoodEntriesForDate(todayKey).then((entries) => setProteinToday(entries.reduce((s, e) => s + e.proteinGrams, 0)));

      getMyProfile().then((profile) => {
        listWeightEntries().then((entries) => {
          const sorted = [...entries].sort((a, b) => (a.date < b.date ? -1 : 1));
          const latest = sorted.at(-1) ?? null;
          const previous = sorted.at(-2) ?? null;
          setLatestWeightKg(latest?.weightKg ?? null);
          setWeightDelta(latest && previous ? latest.weightKg - previous.weightKg : null);
          setWeightTrend(sorted.slice(-14).map((e) => e.weightKg));
          setProteinGoal(latest ? Math.round(latest.weightKg * profile.proteinPerKg) : null);
        });
      });

      listSessionTypes().then(setSessionTypes);

      listWorkoutSessionsInRange(rangeStart, todayKey).then((sessions) => {
        const monthPrefix = todayKey.slice(0, 7);
        setSessionsThisMonth(sessions.filter((s) => s.date.startsWith(monthPrefix)).length);

        const byDate = new Map<string, WorkoutSession[]>();
        for (const s of sessions) {
          const list = byDate.get(s.date) ?? [];
          list.push(s);
          byDate.set(s.date, list);
        }
        const weekMap = new Map<string, WorkoutSession[]>();
        for (const d of weekDates) {
          const key = toDateKey(d);
          weekMap.set(key, byDate.get(key) ?? []);
        }
        setWeekSessions(weekMap);

        setRecentSessions([...sessions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5));
      });
    }, [])
  );

  const typesById = new Map(sessionTypes.map((t) => [t.id, t]));
  const today = new Date();
  const weekStart = startOfWeek(today);
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <Text className="font-bold text-h1 text-text dark:text-text-dark">{fullDateLabel(today)}</Text>

        {proteinGoal === null ? (
          <Card>
            <Text className="text-text dark:text-text-dark">
              Saisis ton poids dans l&apos;onglet Poids pour suivre ton objectif protéines.
            </Text>
          </Card>
        ) : (
          <GoalCard title="Protéines aujourd'hui" value={Math.round(proteinToday)} goal={proteinGoal} />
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
          <SectionHeader title="Cette semaine" />
          <Card>
            <WeekHeader />
            <View className="flex-row justify-between">
              {weekDates.map((day) => {
                const sessions = weekSessions.get(toDateKey(day)) ?? [];
                const dots = sessions.map((s) => colorFor(s.sessionTypeId ? typesById.get(s.sessionTypeId)?.colorKey : undefined));
                return (
                  <DayCell key={toDateKey(day)} day={day.getDate()} dots={dots} today={isSameDay(day, today)} />
                );
              })}
            </View>
          </Card>
        </View>

        <View>
          <SectionHeader title="Séances récentes" />
          {recentSessions.length === 0 ? (
            <EmptyState title="Aucune séance récente" description="Ajoute ta première séance dans l'onglet Calendrier." icon={<Dumbbell size={20} color="#6E7268" />} />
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
