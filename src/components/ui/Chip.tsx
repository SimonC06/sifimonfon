import { View, Text, Pressable } from 'react-native';
import { cn } from '@/lib/cn';
import { sessionColors, type SessionColorKey } from '@/theme';

/** Chip sélectionnable — filtres de type de séance. */
export function Chip({
  label, selected, onPress, dotColor,
}: { label: string; selected?: boolean; onPress?: () => void; dotColor?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={cn(
        'h-9 flex-row items-center gap-2 rounded-chip px-3.5 active:opacity-70',
        selected
          ? 'bg-accent dark:bg-accent-dark'
          : 'bg-surface dark:bg-surface-dark border border-border dark:border-border-dark',
      )}>
      {dotColor ? <View className="h-2 w-2 rounded-pill" style={{ backgroundColor: dotColor }} /> : null}
      <Text className={cn('text-small', selected ? 'font-semi text-onAccent dark:text-onAccent-dark' : 'font-medium text-muted dark:text-muted-dark')}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Pastille d'état — FAIT / PRÉVU / MANQUÉ. */
export function StatusPill({ status }: { status: 'done' | 'planned' | 'missed' | 'rest' }) {
  const map = {
    done:    ['FAIT',   'bg-accent-soft dark:bg-accent-soft-dark border-accent-line dark:border-accent-line-dark text-accent dark:text-accent-dark'],
    planned: ['PRÉVU',  'bg-surface-alt dark:bg-surface-alt-dark border-border dark:border-border-dark text-muted dark:text-muted-dark'],
    missed:  ['MANQUÉ', 'bg-danger-soft dark:bg-danger-soft-dark border-transparent text-danger dark:text-danger-dark'],
    rest:    ['REPOS',  'bg-success-soft dark:bg-success-soft-dark border-transparent text-success dark:text-success-dark'],
  }[status];
  return (
    <View className={cn('rounded-pill border px-2.5 py-1', map[1])}>
      <Text className={cn('font-mono text-micro tracking-[0.8px]', map[1])}>{map[0]}</Text>
    </View>
  );
}

/** Sélecteur de couleur pour un type de séance. */
export function ColorPicker({
  value, onChange,
}: { value: SessionColorKey; onChange: (k: SessionColorKey) => void }) {
  const keys = Object.keys(sessionColors) as SessionColorKey[];
  return (
    <View className="flex-row flex-wrap gap-2.5">
      {keys.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={sessionColors[k].label}
            className={cn(
              'h-11 w-11 items-center justify-center rounded-[14px]',
              on && 'border-2 border-text dark:border-text-dark',
            )}>
            <View
              className="h-[30px] w-[30px] rounded-[10px]"
              style={{ backgroundColor: sessionColors[k].light }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Contrôle segmenté — période d'un graphe, unité kg/lb. */
export function Segmented({
  options, value, onChange,
}: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <View className="flex-row rounded-field bg-surface-alt dark:bg-surface-alt-dark p-1">
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable key={o} onPress={() => onChange(o)} className={cn('flex-1 h-9 items-center justify-center rounded-[10px]', on && 'bg-surface dark:bg-surface-dark')}>
            <Text className={cn('text-small', on ? 'font-semi text-text dark:text-text-dark' : 'font-medium text-muted dark:text-muted-dark')}>{o}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
