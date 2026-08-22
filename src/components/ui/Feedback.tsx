import { View, Text } from 'react-native';
import { cn } from '@/lib/cn';
import { Button } from './Button';

/** État vide — toujours : icône neutre, une phrase, une action. */
export function EmptyState({
  title, description, actionLabel, onAction, icon,
}: { title: string; description?: string; actionLabel?: string; onAction?: () => void; icon?: React.ReactNode }) {
  return (
    <View className="items-center gap-1.5 rounded-card border border-dashed border-border dark:border-border-dark px-6 py-7">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface dark:bg-surface-dark border border-border dark:border-border-dark mb-1">
        {icon}
      </View>
      <Text className="font-semi text-body text-text dark:text-text-dark">{title}</Text>
      {description ? (
        <Text className="text-center font-sans text-small text-muted dark:text-muted-dark">{description}</Text>
      ) : null}
      {actionLabel ? <View className="mt-3"><Button title={actionLabel} size="sm" onPress={onAction} /></View> : null}
    </View>
  );
}

/** Message inline — erreur de formulaire, confirmation, info. */
export function InlineAlert({
  tone = 'info', children,
}: { tone?: 'info' | 'success' | 'danger'; children: React.ReactNode }) {
  const map = {
    info:    'bg-accent-soft dark:bg-accent-soft-dark text-accent dark:text-accent-dark',
    success: 'bg-success-soft dark:bg-success-soft-dark text-success dark:text-success-dark',
    danger:  'bg-danger-soft dark:bg-danger-soft-dark text-danger dark:text-danger-dark',
  }[tone];
  return (
    <View className={cn('rounded-field px-3.5 py-3', map)}>
      <Text className={cn('font-medium text-small', map)}>{children}</Text>
    </View>
  );
}

/** Placeholder de chargement. */
export function Skeleton({ className }: { className?: string }) {
  return <View className={cn('rounded-xl bg-surface-alt dark:bg-surface-alt-dark opacity-70', className)} />;
}
