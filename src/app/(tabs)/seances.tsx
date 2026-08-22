import { useFocusEffect } from "expo-router";
import { Check, Dumbbell, MapPin } from "lucide-react-native";
import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DatePickerField } from "@/components/DatePickerField";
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
import { fullDateLabel, toDateKey } from "@/lib/date";
import { sessionColors, useThemeColors } from "@/theme";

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
        <Text className="font-bold text-h1 text-text dark:text-text-dark">
          Séances
        </Text>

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
          <Card padded={false} className="overflow-hidden">
            {sessions.map((session, i) => {
              const type = session.sessionTypeId
                ? typesById.get(session.sessionTypeId)
                : undefined;
              const gym = gymsById.get(session.gymId);
              const subtitleParts = [
                fullDateLabel(new Date(session.date + "T00:00:00")),
                durationLabel(session.durationMinutes),
              ];
              if (gym) subtitleParts.push(gym.name);
              if (session.notes) subtitleParts.push(session.notes);

              return (
                <SwipeToDelete
                  key={session.id}
                  onDelete={() => handleDelete(session.id)}
                >
                  <ListRow
                    title={type?.name ?? "Sans type"}
                    subtitle={subtitleParts.join(" · ")}
                    accentColor={
                      type ? sessionColors[type.colorKey].light : undefined
                    }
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
