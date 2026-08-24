import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

import { PageTitle } from '@/components/PageTitle';
import { BarSparkline, Card, DayCell, EmptyState, ListRow, SectionHeader, StatCard, WeekHeader } from '@/components/ui';
import type { Gym } from '@/data/dto/gymDto';
import type { SessionType } from '@/data/dto/sessionTypeDto';
import type { WeightEntry } from '@/data/dto/weightEntryDto';
import type { WorkoutSession } from '@/data/dto/workoutSessionDto';
import { listFoodEntriesInRange } from '@/data/repositories/foodEntryRepository';
import { getMyProfile } from '@/data/repositories/profileRepository';
import { listGyms } from '@/data/repositories/gymRepository';
import { listSessionTypes } from '@/data/repositories/sessionTypeRepository';
import { listWeightEntries } from '@/data/repositories/weightEntryRepository';
import { getFirstWorkoutSessionDate, listWorkoutSessionsInRange } from '@/data/repositories/workoutSessionRepository';
import { sessionColors, useThemeColors, type SessionColorKey } from '@/theme';
import { cn } from '@/lib/cn';
import { fromDateKey, fullDateLabel, isSameDay, monthGridDays, monthLabel, toDateKey } from '@/lib/date';

function monthKey(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

function colorFor(key: SessionColorKey | undefined) {
  return key ? sessionColors[key].light : '#9BA093';
}

export default function RecapScreen() {
  const c = useThemeColors();
  const [monthAnchor, setMonthAnchor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => new Date());
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [sessionsInGrid, setSessionsInGrid] = useState<WorkoutSession[]>([]);
  const [foodEntriesInMonth, setFoodEntriesInMonth] = useState<{ date: string; proteinGrams: number }[]>([]);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [proteinPerKg, setProteinPerKg] = useState(1.8);
  const [firstSessionMonth, setFirstSessionMonth] = useState<Date | null>(null);

  const days = useMemo(() => monthGridDays(monthAnchor), [monthAnchor]);

  useFocusEffect(
    useCallback(() => {
      const gridDays = monthGridDays(monthAnchor);
      const gridStart = toDateKey(gridDays[0]);
      const gridEnd = toDateKey(gridDays[gridDays.length - 1]);
      const monthStart = toDateKey(new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1));
      const monthEnd = toDateKey(new Date(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, 0));

      listSessionTypes().then(setSessionTypes);
      listGyms().then(setGyms);
      getMyProfile().then((profile) => setProteinPerKg(profile.proteinPerKg));
      listWeightEntries().then(setWeightEntries);
      listWorkoutSessionsInRange(gridStart, gridEnd).then(setSessionsInGrid);
      listFoodEntriesInRange(monthStart, monthEnd).then(setFoodEntriesInMonth);
      getFirstWorkoutSessionDate().then((date) => setFirstSessionMonth(date ? fromDateKey(date.slice(0, 8) + '01') : null));
    }, [monthAnchor])
  );

  const canGoToPreviousMonth = !firstSessionMonth || monthKey(monthAnchor) > monthKey(firstSessionMonth);

  const typesById = useMemo(() => new Map(sessionTypes.map((t) => [t.id, t])), [sessionTypes]);
  const gymsById = useMemo(() => new Map(gyms.map((g) => [g.id, g])), [gyms]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>();
    for (const s of sessionsInGrid) {
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, [sessionsInGrid]);

  const monthPrefix = toDateKey(monthAnchor).slice(0, 7);
  const monthSessions = useMemo(() => sessionsInGrid.filter((s) => s.date.startsWith(monthPrefix)), [sessionsInGrid, monthPrefix]);

  const typeBreakdown = useMemo(() => {
    const counts = new Map<string | null, number>();
    for (const s of monthSessions) {
      counts.set(s.sessionTypeId, (counts.get(s.sessionTypeId) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([typeId, count]) => ({ type: typeId ? typesById.get(typeId) : undefined, count }))
      .sort((a, b) => b.count - a.count);
  }, [monthSessions, typesById]);

  const proteinByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of foodEntriesInMonth) {
      map.set(entry.date, (map.get(entry.date) ?? 0) + entry.proteinGrams);
    }
    return map;
  }, [foodEntriesInMonth]);

  const avgProteinPerDay = useMemo(() => {
    if (proteinByDate.size === 0) return null;
    const total = [...proteinByDate.values()].reduce((s, v) => s + v, 0);
    return Math.round(total / proteinByDate.size);
  }, [proteinByDate]);

  /** Un point par jour du mois (0 si rien saisi) + statut (atteint / manqué / à venir), pour que le mois entier tienne dans le graphique. */
  const proteinDays = useMemo(() => {
    const lastDay = new Date(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, 0).getDate();
    const todayKey = toDateKey(new Date());
    const sortedWeights = [...weightEntries].sort((a, b) => (a.date < b.date ? -1 : 1));

    return Array.from({ length: lastDay }, (_, i) => {
      const key = toDateKey(new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), i + 1));
      const isFuture = key > todayKey;
      const protein = proteinByDate.get(key) ?? 0;
      const weightAsOf = sortedWeights.filter((w) => w.date <= key).at(-1);
      const goal = weightAsOf ? weightAsOf.weightKg * proteinPerKg : null;
      const met = !isFuture && goal !== null && protein >= goal;
      const loggedButMissed = !isFuture && !met && protein > 0;
      return { key, protein, goal, isFuture, met, loggedButMissed };
    });
  }, [monthAnchor, proteinByDate, weightEntries, proteinPerKg]);

  const maxProtein = Math.max(1, ...proteinDays.map((d) => d.protein));

  const weightTrend = useMemo(() => {
    const monthStart = toDateKey(new Date(monthAnchor.getFullYear(), monthAnchor.getMonth(), 1));
    const monthEnd = toDateKey(new Date(monthAnchor.getFullYear(), monthAnchor.getMonth() + 1, 0));
    return [...weightEntries]
      .filter((e) => e.date >= monthStart && e.date <= monthEnd)
      .sort((a, b) => (a.date < b.date ? -1 : 1));
  }, [weightEntries, monthAnchor]);

  const weightDelta =
    weightTrend.length >= 2 ? weightTrend[weightTrend.length - 1].weightKg - weightTrend[0].weightKg : null;

  const selectedDateKey = selectedDate ? toDateKey(selectedDate) : null;
  const selectedSessions = selectedDateKey ? (sessionsByDate.get(selectedDateKey) ?? []) : [];
  const selectedProtein = selectedDateKey ? (proteinByDate.get(selectedDateKey) ?? 0) : 0;
  const selectedWeight = selectedDateKey ? weightEntries.find((e) => e.date === selectedDateKey) : undefined;
  const selectedProteinGoal = useMemo(() => {
    if (!selectedDateKey) return null;
    const latest = [...weightEntries].filter((e) => e.date <= selectedDateKey).sort((a, b) => (a.date < b.date ? -1 : 1)).at(-1);
    return latest ? Math.round(latest.weightKg * proteinPerKg) : null;
  }, [weightEntries, selectedDateKey, proteinPerKg]);

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <PageTitle>Récap</PageTitle>

        <View>
          <View className="flex-row items-center justify-between px-1 mb-2">
            <Pressable
              onPress={() => setMonthAnchor((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              disabled={!canGoToPreviousMonth}
              hitSlop={8}
              className={!canGoToPreviousMonth ? 'opacity-30' : undefined}>
              <ChevronLeft size={22} color={c.muted} />
            </Pressable>
            <Text className="font-semi text-body text-text dark:text-text-dark">{monthLabel(monthAnchor)}</Text>
            <Pressable onPress={() => setMonthAnchor((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} hitSlop={8}>
              <ChevronRight size={22} color={c.muted} />
            </Pressable>
          </View>

          <Card>
            <WeekHeader />
            <View className="flex-row flex-wrap">
              {days.map((day) => {
                const dateKey = toDateKey(day);
                const dots = (sessionsByDate.get(dateKey) ?? []).map((s) =>
                  colorFor(s.sessionTypeId ? typesById.get(s.sessionTypeId)?.colorKey : undefined)
                );
                return (
                  <View key={dateKey} style={{ width: `${100 / 7}%` }} className="items-center py-0.5">
                    <DayCell
                      day={day.getDate()}
                      dots={dots}
                      selected={!!selectedDate && isSameDay(day, selectedDate)}
                      today={isSameDay(day, new Date())}
                      muted={day.getMonth() !== monthAnchor.getMonth()}
                      onPress={() => setSelectedDate(day)}
                    />
                  </View>
                );
              })}
            </View>
          </Card>
        </View>

        {selectedDate ? (
          <View>
            <SectionHeader title={fullDateLabel(selectedDate)} />
            <Card className="gap-3">
              {selectedSessions.length === 0 ? (
                <Text className="text-muted dark:text-muted-dark">Aucune séance ce jour-là.</Text>
              ) : (
                <View className="gap-2">
                  {selectedSessions.map((session) => {
                    const type = session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined;
                    const gym = gymsById.get(session.gymId);
                    return (
                      <View key={session.id} className="flex-row items-center gap-2">
                        <View className="h-2 w-2 rounded-pill" style={{ backgroundColor: colorFor(type?.colorKey) }} />
                        <Text className="font-medium text-body text-text dark:text-text-dark">{type?.name ?? 'Sans type'}</Text>
                        {gym ? <Text className="text-small text-muted dark:text-muted-dark">· {gym.name}</Text> : null}
                      </View>
                    );
                  })}
                </View>
              )}

              <View className="flex-row items-center justify-between">
                <Text className="text-small text-muted dark:text-muted-dark">Protéines</Text>
                <Text className="font-mono text-small text-text dark:text-text-dark">
                  {Math.round(selectedProtein)} g{selectedProteinGoal ? ` / ${selectedProteinGoal} g` : ''}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-small text-muted dark:text-muted-dark">Poids</Text>
                <Text className="font-mono text-small text-text dark:text-text-dark">
                  {selectedWeight ? `${selectedWeight.weightKg.toFixed(1)} kg` : '—'}
                </Text>
              </View>
            </Card>
          </View>
        ) : null}

        <View>
          <SectionHeader title="Résumé du mois" />
          <View className="flex-row gap-2">
            <StatCard label="Séances" value={String(monthSessions.length)} />
            <StatCard label="Protéines" value={avgProteinPerDay !== null ? String(avgProteinPerDay) : '—'} unit="g/j moy." />
            <StatCard
              label="Poids"
              value={weightDelta !== null ? `${weightDelta > 0 ? '+' : ''}${weightDelta.toFixed(1)}` : '—'}
              unit="kg"
            />
          </View>
        </View>

        {weightTrend.length >= 2 ? (
          <Card>
            <SectionHeader title="Tendance du poids (mois)" />
            <BarSparkline data={weightTrend.map((e) => e.weightKg)} />
          </Card>
        ) : null}

        {proteinByDate.size > 0 ? (
          <Card>
            <SectionHeader title="Protéines (mois)" />
            <View className="flex-row items-end gap-1" style={{ height: 74 }}>
              {proteinDays.map((d) => (
                <View
                  key={d.key}
                  className={cn(
                    'flex-1 rounded-[3px]',
                    d.isFuture
                      ? 'bg-surface-alt dark:bg-surface-alt-dark'
                      : d.met
                        ? 'bg-success dark:bg-success-dark'
                        : d.loggedButMissed
                          ? 'bg-warning dark:bg-warning-dark'
                          : 'bg-border dark:bg-border-dark'
                  )}
                  style={{
                    height: `${d.isFuture ? 15 : 25 + (d.protein / maxProtein) * 75}%`,
                    opacity: d.isFuture ? 0.5 : 1,
                  }}
                />
              ))}
            </View>
            <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1.5 mt-2">
              <View className="flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-pill bg-success dark:bg-success-dark" />
                <Text className="font-sans text-caption text-muted dark:text-muted-dark">Objectif atteint</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-pill bg-warning dark:bg-warning-dark" />
                <Text className="font-sans text-caption text-muted dark:text-muted-dark">Sous l&apos;objectif</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-pill bg-border dark:bg-border-dark" />
                <Text className="font-sans text-caption text-muted dark:text-muted-dark">Rien saisi</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <View className="h-2 w-2 rounded-pill bg-surface-alt dark:bg-surface-alt-dark" />
                <Text className="font-sans text-caption text-muted dark:text-muted-dark">À venir</Text>
              </View>
            </View>
          </Card>
        ) : null}

        <View>
          <SectionHeader title="Répartition par type" />
          {typeBreakdown.length === 0 ? (
            <EmptyState title="Aucune séance ce mois-ci" />
          ) : (
            <Card padded={false} className="overflow-hidden">
              {typeBreakdown.map(({ type, count }, i) => (
                <ListRow
                  key={type?.id ?? 'none'}
                  title={type?.name ?? 'Sans type'}
                  accentColor={type ? sessionColors[type.colorKey].light : undefined}
                  last={i === typeBreakdown.length - 1}
                  right={<Text className="font-mono-bold text-body text-text dark:text-text-dark">{count}</Text>}
                />
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
