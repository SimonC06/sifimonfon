import { router, useFocusEffect } from "expo-router";
import { Check, Clock, Dumbbell, MapPin, Play } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DatePickerField } from "@/components/DatePickerField";
import { PageTitle } from "@/components/PageTitle";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  InlineAlert,
  ListRow,
  SectionHeader,
  Segmented,
  SwipeToDelete,
  TextField,
} from "@/components/ui";
import type { Gym } from "@/data/dto/gymDto";
import type { SessionType } from "@/data/dto/sessionTypeDto";
import {
  DURATION_OPTIONS_MINUTES,
  durationLabel,
  type WorkoutSession,
} from "@/data/dto/workoutSessionDto";
import { listGyms } from "@/data/repositories/gymRepository";
import { listSessionTypes } from "@/data/repositories/sessionTypeRepository";
import {
  createWorkoutSession,
  deleteWorkoutSession,
  listAllWorkoutSessions,
} from "@/data/repositories/workoutSessionRepository";
import { cn } from "@/lib/cn";
import { addDays, fromDateKey, fullDateLabel, toDateKey } from "@/lib/date";
import { sessionColors, useThemeColors } from "@/theme";

function dateGroupLabel(dateKey: string): string {
  if (dateKey === toDateKey(new Date())) return "Aujourd'hui";
  if (dateKey === toDateKey(addDays(new Date(), -1))) return 'Hier';
  return fullDateLabel(fromDateKey(dateKey));
}

function SessionRow({
  session,
  type,
  gym,
  onDelete,
  last,
}: {
  session: WorkoutSession;
  type: SessionType | undefined;
  gym: Gym | undefined;
  onDelete: () => void;
  last?: boolean;
}) {
  const c = useThemeColors();
  const color = type ? sessionColors[type.colorKey].light : c.faint;

  return (
    <SwipeToDelete onDelete={onDelete}>
      <View className={cn('flex-row gap-3 px-3 py-3', !last && 'border-b border-border dark:border-border-dark')}>
        <View className="w-1 self-stretch rounded-pill" style={{ backgroundColor: color }} />
        <View className="flex-1 gap-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="font-semi text-body text-text dark:text-text-dark">{type?.name ?? 'Sans type'}</Text>
            <View className="flex-row items-center gap-1">
              <Clock size={13} color={c.muted} />
              <Text className="font-mono text-caption text-muted dark:text-muted-dark">
                {durationLabel(session.durationMinutes)}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-1">
            <MapPin size={13} color={c.muted} />
            <Text className="font-sans text-small text-muted dark:text-muted-dark">
              {gym ? `${gym.name} · ${gym.city}` : 'Sans salle'}
            </Text>
          </View>
          {session.notes ? (
            <Text className="font-sans text-small text-muted dark:text-muted-dark">{session.notes}</Text>
          ) : null}
        </View>
      </View>
    </SwipeToDelete>
  );
}

export default function SeancesScreen() {
  const c = useThemeColors();
  const [date, setDate] = useState(() => new Date());
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [gyms, setGyms] = useState<Gym[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"Séances" | "Ajouter">("Séances");

  const refresh = useCallback(async () => {
    setSessions(await listAllWorkoutSessions());
  }, []);

  useFocusEffect(
    useCallback(() => {
      listSessionTypes().then((types) => {
        setSessionTypes(types);
        setSelectedTypeId((current) => current ?? types[0]?.id ?? null);
      });
      listGyms().then((loadedGyms) => {
        setGyms(loadedGyms);
        setSelectedGymId((current) => current ?? loadedGyms[0]?.id ?? null);
      });
      refresh();
    }, [refresh]),
  );

  const typesById = new Map(sessionTypes.map((t) => [t.id, t]));
  const gymsById = new Map(gyms.map((g) => [g.id, g]));

  const groupedSessions = useMemo(() => {
    const groups: { dateKey: string; sessions: WorkoutSession[] }[] = [];
    for (const session of sessions) {
      const lastGroup = groups.at(-1);
      if (lastGroup && lastGroup.dateKey === session.date) lastGroup.sessions.push(session);
      else groups.push({ dateKey: session.date, sessions: [session] });
    }
    return groups;
  }, [sessions]);

  async function handleAdd() {
    setError(null);
    if (!selectedGymId) return;
    setSubmitting(true);
    try {
      await createWorkoutSession({
        date: toDateKey(date),
        sessionTypeId: selectedTypeId,
        gymId: selectedGymId,
        durationMinutes,
        notes: notes.trim(),
      });
      setNotes("");
      await refresh();
      setView("Séances");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inattendue");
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
      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerClassName="pb-6 gap-4"
      >
        <PageTitle>Séances</PageTitle>

        <Button
          title="Lancer une séance"
          onPress={() => router.push('/session-runner')}
          left={<Play size={18} color="#FFF6F0" />}
          fullWidth
        />

        <Segmented options={["Séances", "Ajouter"]} value={view} onChange={(v) => setView(v as "Séances" | "Ajouter")} />

        {view === "Ajouter" ? (
          sessionTypes.length === 0 ? (
            <EmptyState
              title="Aucun type de séance"
              description="Crée-en un dans Réglages > Types de séance pour pouvoir ajouter une séance."
            />
          ) : gyms.length === 0 ? (
            <EmptyState
              title="Aucune salle enregistrée"
              description="Ajoute une salle dans Réglages > Salles de sport pour pouvoir ajouter une séance."
              icon={<MapPin size={20} color="#6E7268" />}
            />
          ) : (
          <View className="gap-4">
            <View>
              <SectionHeader title="Date" />
              <Card>
                <DatePickerField date={date} onChange={setDate} />
              </Card>
            </View>

            <View>
              <SectionHeader title="Durée" />
              <View className="flex-row flex-wrap gap-2">
                {DURATION_OPTIONS_MINUTES.map((minutes) => (
                  <Chip
                    key={minutes}
                    label={durationLabel(minutes)}
                    selected={durationMinutes === minutes}
                    onPress={() => setDurationMinutes(minutes)}
                  />
                ))}
              </View>
            </View>

            <View>
              <SectionHeader title="Type de séance" />
              <Card padded={false} className="overflow-hidden">
                {sessionTypes.map((type, i) => (
                  <ListRow
                    key={type.id}
                    title={type.name}
                    accentColor={sessionColors[type.colorKey].light}
                    onPress={() => setSelectedTypeId(type.id)}
                    last={i === sessionTypes.length - 1}
                    right={
                      selectedTypeId === type.id ? (
                        <Check size={20} color={c.accent} />
                      ) : undefined
                    }
                  />
                ))}
              </Card>
            </View>

            <View>
              <SectionHeader title="Salle" />
              <Card padded={false} className="overflow-hidden">
                {gyms.map((gym, i) => (
                  <ListRow
                    key={gym.id}
                    title={gym.name}
                    subtitle={gym.city}
                    onPress={() => setSelectedGymId(gym.id)}
                    last={i === gyms.length - 1}
                    right={
                      selectedGymId === gym.id ? (
                        <Check size={20} color={c.accent} />
                      ) : undefined
                    }
                  />
                ))}
              </Card>
            </View>

            <View>
              <SectionHeader title="Notes" />
              <Card>
                <TextField
                  label="Notes"
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Optionnel"
                />
              </Card>
            </View>

            {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
            <Button
              title="Ajouter la séance"
              onPress={handleAdd}
              loading={submitting}
              disabled={submitting || !selectedTypeId || !selectedGymId}
            />
          </View>
          )
        ) : sessions.length === 0 ? (
          <EmptyState
            title="Aucune séance"
            description="Ajoute ta première séance ci-dessus."
            icon={<Dumbbell size={20} color="#6E7268" />}
          />
        ) : (
          <View className="gap-4">
            {groupedSessions.map((group) => (
              <View key={group.dateKey}>
                <Text className="font-mono text-micro uppercase tracking-[1.2px] text-muted dark:text-muted-dark mb-1.5 px-1">
                  {dateGroupLabel(group.dateKey)}
                </Text>
                <Card padded={false} className="overflow-hidden">
                  {group.sessions.map((session, i) => (
                    <SessionRow
                      key={session.id}
                      session={session}
                      type={session.sessionTypeId ? typesById.get(session.sessionTypeId) : undefined}
                      gym={gymsById.get(session.gymId)}
                      onDelete={() => handleDelete(session.id)}
                      last={i === group.sessions.length - 1}
                    />
                  ))}
                </Card>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
