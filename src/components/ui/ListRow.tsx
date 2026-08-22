import { View, Text, Pressable, Switch } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme';

/** Ligne de liste avec barre de couleur du type de séance. */
export function ListRow({
  title, subtitle, accentColor, right, onPress, first, last,
}: {
  title: string; subtitle?: string; accentColor?: string;
  right?: React.ReactNode; onPress?: () => void; first?: boolean; last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={cn('flex-row items-center gap-3 px-3 py-3 active:bg-surface-alt dark:active:bg-surface-alt-dark',
        !last && 'border-b border-border dark:border-border-dark')}>
      {accentColor ? <View className="w-1 self-stretch rounded-pill" style={{ backgroundColor: accentColor }} /> : null}
      <View className="flex-1 gap-0.5">
        <Text className="font-semi text-body text-text dark:text-text-dark">{title}</Text>
        {subtitle ? <Text className="font-sans text-small text-muted dark:text-muted-dark">{subtitle}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

/** Glisser vers la gauche pour révéler « Supprimer ». Appui long = alternative accessible. */
export function SwipeToDelete({
  children, onDelete, threshold = -88,
}: { children: React.ReactNode; onDelete: () => void; threshold?: number }) {
  const x = useSharedValue(0);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((e) => { x.value = Math.min(0, Math.max(-120, e.translationX)); })
    .onEnd(() => {
      if (x.value < threshold) { x.value = withSpring(-500); runOnJS(onDelete)(); }
      else x.value = withSpring(0);
    });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View className="relative overflow-hidden bg-danger dark:bg-danger-dark">
      <View className="absolute inset-y-0 right-0 w-[88px] items-center justify-center">
        <Text className="font-semi text-small text-onDanger dark:text-onDanger-dark">Supprimer</Text>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={style} className="bg-surface dark:bg-surface-dark">{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

/** Ligne de réglage avec interrupteur. */
export function SettingRow({
  title, description, value, onValueChange, last,
}: { title: string; description?: string; value: boolean; onValueChange: (v: boolean) => void; last?: boolean }) {
  const c = useThemeColors();
  return (
    <View className={cn('flex-row items-center gap-3 px-4 py-3.5', !last && 'border-b border-border dark:border-border-dark')}>
      <View className="flex-1 gap-0.5">
        <Text className="font-medium text-body text-text dark:text-text-dark">{title}</Text>
        {description ? <Text className="font-sans text-caption text-muted dark:text-muted-dark">{description}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange}
        trackColor={{ true: c.accent, false: c.border }} thumbColor={c.surface} />
    </View>
  );
}
