import { View, Text, Pressable } from 'react-native';
import { cn } from '@/lib/cn';

/** Conteneur de base. tone="inverse" = carte sombre en light mode (pour un chiffre clé). */
export function Card({
  children, className, tone = 'default', padded = true, onPress,
}: {
  children: React.ReactNode; className?: string;
  tone?: 'default' | 'inverse' | 'accent' | 'dashed'; padded?: boolean; onPress?: () => void;
}) {
  const tones = {
    default: 'bg-surface dark:bg-surface-dark border border-border dark:border-border-dark',
    inverse: 'bg-text dark:bg-surface-alt-dark',
    accent:  'bg-accent-soft dark:bg-accent-soft-dark border border-accent-line dark:border-accent-line-dark',
    dashed:  'border border-dashed border-border dark:border-border-dark',
  }[tone];
  const cls = cn('rounded-card', tones, padded && 'p-[18px]', className);
  if (onPress) return <Pressable onPress={onPress} className={cn(cls, 'active:opacity-80')}>{children}</Pressable>;
  return <View className={cls}>{children}</View>;
}

/** En-tête de section : titre + action optionnelle à droite. */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="flex-row items-baseline justify-between mb-3">
      <Text className="font-semi text-lead text-text dark:text-text-dark">{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={12}>
          <Text className="font-medium text-small text-accent dark:text-accent-dark">{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Tuile de métrique compacte (poids, série, séances du mois). */
export function StatCard({
  label, value, unit, delta, tone = 'default',
}: {
  label: string; value: string; unit?: string;
  delta?: { text: string; direction: 'up' | 'down' | 'neutral' };
  tone?: 'default' | 'inverse';
}) {
  const inverse = tone === 'inverse';
  return (
    <Card tone={tone} padded={false} className="flex-1 p-3">
      <Text className={cn('font-mono text-micro uppercase tracking-[1.4px]',
        inverse ? 'text-faint-dark' : 'text-muted dark:text-muted-dark')}>{label}</Text>
      <View className="flex-row items-baseline gap-1 mt-0.5">
        <Text className={cn('font-mono-bold text-h3', inverse ? 'text-text-dark' : 'text-text dark:text-text-dark')}>{value}</Text>
        {unit ? <Text className={cn('font-mono text-caption', inverse ? 'text-faint-dark' : 'text-muted dark:text-muted-dark')}>{unit}</Text> : null}
      </View>
      {delta ? (
        <Text className={cn('font-mono text-micro mt-0.5',
          delta.direction === 'down' ? 'text-success dark:text-success-dark'
          : delta.direction === 'up' ? 'text-accent dark:text-accent-dark'
          : inverse ? 'text-faint-dark' : 'text-muted dark:text-muted-dark')}>{delta.text}</Text>
      ) : null}
    </Card>
  );
}
