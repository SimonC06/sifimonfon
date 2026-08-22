import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const container: Record<Variant, string> = {
  primary:   'bg-accent dark:bg-accent-dark active:bg-accent-pressed dark:active:bg-accent-pressed-dark',
  secondary: 'bg-transparent border-[1.5px] border-text dark:border-text-dark active:bg-surface-alt dark:active:bg-surface-alt-dark',
  ghost:     'bg-transparent active:bg-surface-alt dark:active:bg-surface-alt-dark',
  danger:    'bg-danger-soft dark:bg-danger-soft-dark active:opacity-80',
};
const label: Record<Variant, string> = {
  primary:   'text-onAccent dark:text-onAccent-dark',
  secondary: 'text-text dark:text-text-dark',
  ghost:     'text-accent dark:text-accent-dark',
  danger:    'text-danger dark:text-danger-dark',
};
const sizing: Record<Size, string> = {
  sm: 'h-11 px-4 rounded-xl',      // 44px = hit target minimum
  md: 'h-[52px] px-5 rounded-field',
  lg: 'h-[58px] px-6 rounded-field',
};
const labelSize: Record<Size, string> = { sm: 'text-small', md: 'text-body', lg: 'text-lead' };

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  disabled, loading, fullWidth, left, right,
}: {
  title: string; onPress?: () => void; variant?: Variant; size?: Size;
  disabled?: boolean; loading?: boolean; fullWidth?: boolean;
  left?: React.ReactNode; right?: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      className={cn(
        'flex-row items-center justify-center gap-2',
        sizing[size], container[variant],
        fullWidth && 'w-full',
        (disabled || loading) && 'opacity-40',
      )}>
      {loading ? <ActivityIndicator size="small" /> : left}
      <Text className={cn('font-semi', labelSize[size], label[variant])}>{title}</Text>
      {right}
    </Pressable>
  );
}

/** Bouton flottant rond — ajout rapide de séance / pesée. */
export function Fab({ onPress, icon }: { onPress?: () => void; icon: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="absolute bottom-7 right-5 h-14 w-14 items-center justify-center rounded-pill bg-accent dark:bg-accent-dark active:bg-accent-pressed dark:active:bg-accent-pressed-dark shadow-lg">
      <View className="items-center justify-center">{icon}</View>
    </Pressable>
  );
}
