import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, Vibration, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { X } from 'lucide-react-native';

import { Button, ProgressBar } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme';

const DEFAULT_SETS = 5;
const COUNTDOWN_SECONDS = 5;
const SKIP_COUNTDOWN_SECONDS = 3;
const REST_SECONDS = 90;

type Phase = 'ready' | 'countdown' | 'working' | 'resting' | 'done';

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SessionRunnerScreen() {
  const c = useThemeColors();
  const [phase, setPhase] = useState<Phase>('ready');
  const [currentSet, setCurrentSet] = useState(1);
  const [setsGoal, setSetsGoal] = useState(DEFAULT_SETS);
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
  const restRemaining = phase === 'resting' ? Math.max(0, REST_SECONDS - elapsedSeconds) : null;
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
      beginPhase('working');
    }
  }, [phase, restRemaining]);

  function handleStart() {
    const start = Date.now();
    setSessionStartedAt(start);
    setCurrentSet(1);
    setSetsGoal(DEFAULT_SETS);
    setCountdownDuration(COUNTDOWN_SECONDS);
    beginPhase('countdown', start);
  }

  function handleFinishSet() {
    if (currentSet >= setsGoal) {
      setPhase('done');
    } else {
      setCurrentSet((s) => s + 1);
      beginPhase('resting');
    }
  }

  function handleSkipRest() {
    setCountdownDuration(SKIP_COUNTDOWN_SECONDS);
    beginPhase('countdown');
  }

  function handleAddSet() {
    setSetsGoal((g) => g + 1);
    setCurrentSet((s) => s + 1);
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
            const isDone = phase === 'done' || setNum < currentSet;
            const isCurrent = phase !== 'done' && phase !== 'ready' && setNum === currentSet;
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
            <Text className="font-bold text-h1 text-text dark:text-text-dark text-center">Séance guidée</Text>
            <Text className="font-sans text-body text-muted dark:text-muted-dark text-center">
              {setsGoal} séries · {formatMMSS(REST_SECONDS)} de repos entre chaque
            </Text>
            <Button title="Démarrer" onPress={handleStart} size="lg" />
          </>
        ) : null}

        {phase === 'countdown' ? (
          <>
            <Text className="font-medium text-lead text-muted dark:text-muted-dark">Prépare-toi</Text>
            <Text className="font-mono-bold text-text dark:text-text-dark" style={{ fontSize: 96, lineHeight: 104 }}>
              {countdownRemaining}
            </Text>
            <Text className="font-semi text-body text-text dark:text-text-dark">
              Série {currentSet} / {setsGoal}
            </Text>
          </>
        ) : null}

        {phase === 'working' ? (
          <>
            <Text className="font-bold text-h1 text-text dark:text-text-dark">
              Série {currentSet} / {setsGoal}
            </Text>
            <Text className="font-mono text-lead text-muted dark:text-muted-dark">{formatMMSS(elapsedSeconds)}</Text>
            <Button title="Série terminée" onPress={handleFinishSet} size="lg" fullWidth />
          </>
        ) : null}

        {phase === 'resting' ? (
          <>
            <Text className="font-medium text-lead text-muted dark:text-muted-dark">Repos</Text>
            <Text className="font-mono-bold text-text dark:text-text-dark" style={{ fontSize: 72, lineHeight: 80 }}>
              {formatMMSS(restRemaining ?? 0)}
            </Text>
            <View className="w-full">
              <ProgressBar
                value={REST_SECONDS - (restRemaining ?? 0)}
                max={REST_SECONDS}
                showLabels={false}
              />
            </View>
            <Text className="font-semi text-body text-text dark:text-text-dark">
              Série {currentSet} / {setsGoal} ensuite
            </Text>
            <Button title="Passer le repos" onPress={handleSkipRest} variant="ghost" />
          </>
        ) : null}

        {phase === 'done' ? (
          <>
            <Text className="font-bold text-h1 text-text dark:text-text-dark text-center">Séance terminée 💪</Text>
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
