import { View, Text, Pressable } from 'react-native';
import { cn } from '@/lib/cn';

/** Case de calendrier : jusqu'à 3 pastilles de type de séance sous le numéro. */
export function DayCell({
  day, dots = [], selected, today, muted, onPress,
}: {
  day: number; dots?: string[]; selected?: boolean; today?: boolean; muted?: boolean; onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-[14px] active:opacity-70',
        selected && 'bg-accent dark:bg-accent-dark',
        !selected && today && 'border border-accent dark:border-accent-dark',
      )}>
      <Text className={cn('font-mono text-small',
        selected ? 'text-onAccent dark:text-onAccent-dark'
        : muted ? 'text-faint dark:text-faint-dark'
        : 'text-text dark:text-text-dark')}>{day}</Text>
      <View className="mt-1 h-1.5 flex-row gap-1">
        {dots.slice(0, 3).map((c, i) => (
          <View key={i} className="h-1.5 w-1.5 rounded-pill" style={{ backgroundColor: selected ? '#FFF6F0' : c }} />
        ))}
      </View>
    </Pressable>
  );
}

/** En-tête de mois + grille 7 colonnes. */
export function WeekHeader() {
  return (
    <View className="flex-row justify-between px-1 pb-1">
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
        <Text key={i} className="w-11 text-center font-mono text-micro uppercase tracking-[1.2px] text-muted dark:text-muted-dark">{d}</Text>
      ))}
    </View>
  );
}
