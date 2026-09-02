import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';

import { Button, ProgressBar, Segmented } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme';

const SETS_OPTIONS = [3, 4, 5];
const REST_OPTIONS_SECONDS = [60, 90, 120, 150, 180];
const DEFAULT_SETS = 4;
const DEFAULT_REST_SECONDS = 120;
const COUNTDOWN_SECONDS = 5;
const SKIP_COUNTDOWN_SECONDS = 3;

type Phase = 'ready' | 'countdown' | 'working' | 'resting' | 'done';

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** "1'", "1'30", "2'"… — notation courte pour le sélecteur de temps de repos. */
function formatRestLabel(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return s === 0 ? `${m}'` : `${m}'${s}`;
}

// Pendant le repos, `currentSet` désigne encore la série qu'on vient de
// terminer (l'incrément n'a lieu qu'au retour en 'working') : elle doit donc
// s'afficher comme faite, et aucune pastille ne doit ressortir comme "en
// cours" — sinon on a l'impression d'être déjà en train de faire la
// suivante alors qu'on ne fait que récupérer.
function isSetDone(n: number, current: number, phase: Phase): boolean {
  return phase === 'done' || n < current || (phase === 'resting' && n === current);
}
function isSetCurrent(n: number, current: number, phase: Phase): boolean {
  return (phase === 'working' || phase === 'countdown') && n === current;
}

/**
 * Repère principal — même signature que GoalCard (label micro, chiffre héro,
 * total en retrait) pour rester cohérent avec le reste de l'app plutôt que
 * d'inventer une grosse phrase mixte peu lisible.
 */
function SetHeading({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <View className="items-center gap-2">
      <Text className="font-mono text-micro uppercase tracking-[1.4px] text-muted dark:text-muted-dark">Série</Text>
      <View className="flex-row items-baseline gap-1.5">
        <Text className="font-mono-bold text-metric tracking-tighter text-text dark:text-text-dark">{current}</Text>
        <Text className="font-medium text-body text-muted dark:text-muted-dark">/ {total}</Text>
      </View>
      <Text className="font-bold text-h3 text-text dark:text-text-dark">{label}</Text>
    </View>
  );
}

/** Repères visuels de progression — pour ne plus se perdre dans le compte de séries. */
function SetTracker({ current, total, phase }: { current: number; total: number; phase: Phase }) {
  const c = useThemeColors();
  return (
    <View className="flex-row flex-wrap items-center justify-center gap-2.5">
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
        const isDone = isSetDone(n, current, phase);
        const isCurrent = isSetCurrent(n, current, phase);
        return (
          <View
            key={n}
            className={cn(
              'h-9 w-9 items-center justify-center rounded-pill border-2',
              isDone
                ? 'bg-success-soft dark:bg-success-soft-dark border-success dark:border-success-dark'
                : isCurrent
                  ? 'bg-accent dark:bg-accent-dark border-accent dark:border-accent-dark'
                  : 'bg-transparent border-border dark:border-border-dark'
            )}>
            {isDone ? (
              <Check size={16} color={c.success} />
            ) : (
              <Text
                className={cn(
                  'font-mono-bold text-small',
                  isCurrent ? 'text-onAccent dark:text-onAccent-dark' : 'text-muted dark:text-muted-dark'
                )}>
                {n}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function SessionRunnerScreen() {
  const c = useThemeColors();
  const [phase, setPhase] = useState<Phase>('ready');
  const [currentSet, setCurrentSet] = useState(1);
  const [setsGoal, setSetsGoal] = useState(DEFAULT_SETS);
  const [restDuration, setRestDuration] = useState(DEFAULT_REST_SECONDS);
  const [phaseStartedAt, setPhaseStartedAt] = useState<number | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [countdownDuration, setCountdownDuration] = useState(COUNTDOWN_SECONDS);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (phase === 'ready' || phase === 'done') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [phase]);

  // Démarre une phase en synchronisant `now` sur le même timestamp que
  // `phaseStartedAt` : sinon `now` reste bloqué sur sa dernière valeur
  // (jusqu'à 200ms, voire des secondes si on vient de `ready`/`done` où le
  // ticker est arrêté) et le premier rendu affiche un compte à rebours en
  // avance de plusieurs secondes.
  function beginPhase(nextPhase: Phase, timestamp: number = Date.now()) {
    setPhaseStartedAt(timestamp);
    setNow(timestamp);
    setPhase(nextPhase);
  }

  const elapsedSeconds = phaseStartedAt ? Math.floor((now - phaseStartedAt) / 1000) : 0;
  const countdownRemaining = phase === 'countdown' ? Math.max(0, countdownDuration - elapsedSeconds) : null;
  const restRemaining = phase === 'resting' ? Math.max(0, restDuration - elapsedSeconds) : null;
  const totalElapsed = sessionStartedAt ? Math.floor((now - sessionStartedAt) / 1000) : 0;

  useEffect(() => {
    if (phase === 'countdown' && countdownRemaining === 0) {
      Vibration.vibrate();
      beginPhase('working');
    }
  }, [phase, countdownRemaining]);

  useEffect(() => {
    if (phase === 'resting' && restRemaining === 0) {
      Vibration.vibrate();
      setCurrentSet((s) => s + 1);
      beginPhase('working');
    }
  }, [phase, restRemaining]);

  function handleStart() {
    const start = Date.now();
    setSessionStartedAt(start);
    setCurrentSet(1);
    setCountdownDuration(COUNTDOWN_SECONDS);
    beginPhase('countdown', start);
  }

  function handleFinishSet() {
    if (currentSet >= setsGoal) {
      setPhase('done');
    } else {
      beginPhase('resting');
    }
  }

  function handleSkipRest() {
    setCurrentSet((s) => s + 1);
    setCountdownDuration(SKIP_COUNTDOWN_SECONDS);
    beginPhase('countdown');
  }

  function handleAddSet() {
    setSetsGoal((g) => g + 1);
    beginPhase('resting');
  }

  function handleClose() {
    if (phase === 'ready' || phase === 'done') {
      router.back();
      return;
    }
    Alert.alert('Quitter la séance ?', 'Ta progression sera perdue.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Quitter', style: 'destructive', onPress: () => router.back() },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <View className="flex-row items-center justify-between px-4 pt-2">
        <Pressable onPress={handleClose} hitSlop={12} className="p-1">
          <X size={24} color={c.muted} />
        </Pressable>
        <View className="flex-row gap-2">
          {Array.from({ length: setsGoal }, (_, i) => i + 1).map((setNum) => {
            const isDone = isSetDone(setNum, currentSet, phase);
            const isCurrent = isSetCurrent(setNum, currentSet, phase);
            return (
              <View
                key={setNum}
                className={cn(
                  'h-2.5 w-2.5 rounded-pill',
                  isDone
                    ? 'bg-success dark:bg-success-dark'
                    : isCurrent
                      ? 'bg-accent dark:bg-accent-dark'
                      : 'bg-border dark:bg-border-dark'
                )}
              />
            );
          })}
        </View>
        <View className="w-6" />
      </View>

      <View className="flex-1 items-center justify-center px-6 gap-6">
        {phase === 'ready' ? (
          <>
            <Text className="font-bold text-h1 text-text dark:text-text-dark text-center">Série guidée</Text>
            <Text className="font-sans text-body text-muted dark:text-muted-dark text-center">
              {setsGoal} séries · {formatRestLabel(restDuration)} de repos entre chaque
            </Text>

            <View className="w-full gap-4">
              <View className="gap-2">
                <Text className="font-mono text-micro uppercase tracking-[1.4px] text-muted dark:text-muted-dark text-center">
                  Nombre de séries
                </Text>
                <Segmented
                  options={SETS_OPTIONS.map(String)}
                  value={String(setsGoal)}
                  onChange={(v) => setSetsGoal(Number(v))}
                />
              </View>
              <View className="gap-2">
                <Text className="font-mono text-micro uppercase tracking-[1.4px] text-muted dark:text-muted-dark text-center">
                  Temps de repos
                </Text>
                <Segmented
                  options={REST_OPTIONS_SECONDS.map(formatRestLabel)}
                  value={formatRestLabel(restDuration)}
                  onChange={(label) => {
                    const found = REST_OPTIONS_SECONDS.find((s) => formatRestLabel(s) === label);
                    if (found !== undefined) setRestDuration(found);
                  }}
                />
              </View>
            </View>

            <Button title="Démarrer" onPress={handleStart} size="lg" />
          </>
        ) : null}

        {phase === 'countdown' ? (
          <>
            <SetHeading current={currentSet} total={setsGoal} label="Prépare-toi" />
            <SetTracker current={currentSet} total={setsGoal} phase={phase} />
            <Text className="font-mono-bold text-text dark:text-text-dark" style={{ fontSize: 96, lineHeight: 104 }}>
              {countdownRemaining}
            </Text>
          </>
        ) : null}

        {phase === 'working' ? (
          <>
            <SetHeading current={currentSet} total={setsGoal} label="Effort" />
            <SetTracker current={currentSet} total={setsGoal} phase={phase} />
            <Text className="font-mono text-lead text-muted dark:text-muted-dark">{formatMMSS(elapsedSeconds)}</Text>
            <Button title="Série terminée" onPress={handleFinishSet} size="lg" fullWidth />
          </>
        ) : null}

        {phase === 'resting' ? (
          <>
            <SetHeading current={currentSet} total={setsGoal} label="Repos" />
            <SetTracker current={currentSet} total={setsGoal} phase={phase} />
            <Text className="font-mono-bold text-text dark:text-text-dark" style={{ fontSize: 72, lineHeight: 80 }}>
              {formatMMSS(restRemaining ?? 0)}
            </Text>
            <View className="w-full">
              <ProgressBar
                value={restDuration - (restRemaining ?? 0)}
                max={restDuration}
                showLabels={false}
              />
            </View>
            <Button title="Passer le repos" onPress={handleSkipRest} variant="ghost" />
          </>
        ) : null}

        {phase === 'done' ? (
          <>
            <Text className="font-bold text-h1 text-text dark:text-text-dark text-center">Série terminée 💪</Text>
            <SetTracker current={currentSet} total={setsGoal} phase={phase} />
            <Text className="font-sans text-body text-muted dark:text-muted-dark text-center">
              {setsGoal} séries en {formatMMSS(totalElapsed)}
            </Text>
            <Button title="Terminer" onPress={() => router.back()} size="lg" />
            <Button title="Faire une série de plus" onPress={handleAddSet} variant="secondary" />
          </>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
