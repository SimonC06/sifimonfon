import { View, Text } from 'react-native';
import { cn } from '@/lib/cn';

/** Barre de progression. Passe en success au-delà de 100 % (objectif atteint). */
export function ProgressBar({
  value, max, height = 12, showLabels = true, leftLabel, rightLabel,
}: { value: number; max: number; height?: number; showLabels?: boolean; leftLabel?: string; rightLabel?: string }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const done = value >= max;
  return (
    <View className="gap-2">
      <View className="w-full overflow-hidden rounded-pill bg-border dark:bg-border-dark" style={{ height }}>
        <View
          className={cn('h-full rounded-pill', done ? 'bg-success dark:bg-success-dark' : 'bg-accent dark:bg-accent-dark')}
          style={{ width: `${pct * 100}%` }}
        />
      </View>
      {showLabels ? (
        <View className="flex-row justify-between">
          <Text className="font-mono text-caption text-muted dark:text-muted-dark">{leftLabel ?? Math.round(pct * 100) + ' %'}</Text>
          <Text className="font-mono text-caption text-muted dark:text-muted-dark">
            {rightLabel ?? (done ? 'objectif atteint' : 'reste ' + Math.round(max - value) + ' g')}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/** Carte "protéines du jour" : le composant signature de l'appli. */
export function GoalCard({
  title, value, goal, unit = 'g', footer,
}: { title: string; value: number; goal: number; unit?: string; footer?: React.ReactNode }) {
  return (
    <View className="rounded-card border border-border dark:border-border-dark bg-surface dark:bg-surface-dark p-[18px] gap-3.5">
      <View className="flex-row items-baseline justify-between">
        <Text className="font-semi text-small text-text dark:text-text-dark">{title}</Text>
        <Text className="font-mono text-caption text-muted dark:text-muted-dark">objectif {goal} {unit}</Text>
      </View>
      <View className="flex-row items-baseline gap-1.5">
        <Text className="font-mono-bold text-metric tracking-tighter text-text dark:text-text-dark">{value}</Text>
        <Text className="font-medium text-body text-muted dark:text-muted-dark">/ {goal} {unit}</Text>
      </View>
      <ProgressBar value={value} max={goal} />
      {footer}
    </View>
  );
}

/** Barres verticales — courbe de poids sur N jours, sans dépendance externe. */
export function BarSparkline({
  data, highlightLast = 2, height = 74, unit = 'kg', showValues = true,
}: { data: number[]; highlightLast?: number; height?: number; unit?: string; showValues?: boolean }) {
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const latest = data[data.length - 1];
  return (
    <View className="gap-1.5">
      <View className="flex-row items-end gap-1" style={{ height }}>
        {data.map((d, i) => (
          <View
            key={i}
            className={cn('flex-1 rounded-[3px]',
              i >= data.length - highlightLast ? 'bg-accent dark:bg-accent-dark' : 'bg-border dark:bg-border-dark')}
            style={{ height: `${25 + ((d - min) / span) * 75}%` }}
          />
        ))}
      </View>
      {showValues ? (
        <View className="flex-row justify-between">
          <Text className="font-mono text-caption text-muted dark:text-muted-dark">
            min {min.toFixed(1)} {unit}
          </Text>
          <Text className="font-mono-bold text-caption text-accent dark:text-accent-dark">
            {latest.toFixed(1)} {unit}
          </Text>
          <Text className="font-mono text-caption text-muted dark:text-muted-dark">
            max {max.toFixed(1)} {unit}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
