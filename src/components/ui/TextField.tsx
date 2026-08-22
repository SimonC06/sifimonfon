import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { cn } from '@/lib/cn';
import { useThemeColors } from '@/theme';

export function TextField({
  label, value, onChangeText, placeholder, error, hint, suffix,
  keyboardType = 'default', secureTextEntry, multiline, editable = true, autoFocus,
  autoCapitalize, autoCorrect,
}: {
  label?: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; error?: string | null; hint?: string; suffix?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad' | 'email-address';
  secureTextEntry?: boolean; multiline?: boolean; editable?: boolean; autoFocus?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'; autoCorrect?: boolean;
}) {
  // Un champ mot de passe ne doit jamais capitaliser/corriger automatiquement,
  // sinon la valeur enregistrée diffère de ce que l'utilisateur pense avoir tapé.
  const resolvedAutoCapitalize = autoCapitalize ?? (secureTextEntry ? 'none' : 'sentences');
  const resolvedAutoCorrect = autoCorrect ?? !secureTextEntry;
  const [focused, setFocused] = useState(false);
  const c = useThemeColors();
  return (
    <View className="gap-1.5">
      {label ? (
        <Text className="font-medium text-caption uppercase tracking-[1.2px] text-muted dark:text-muted-dark">{label}</Text>
      ) : null}
      <View
        className={cn(
          'flex-row items-center rounded-field border bg-bg dark:bg-bg-dark px-3.5',
          multiline ? 'min-h-[92px] py-3' : 'h-[52px]',
          error
            ? 'border-danger dark:border-danger-dark'
            : focused
              ? 'border-[1.5px] border-accent dark:border-accent-dark'
              : 'border-border dark:border-border-dark',
          !editable && 'opacity-50',
        )}>
        <TextInput
          className="flex-1 font-sans text-body text-text dark:text-text-dark"
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          placeholderTextColor={c.faint}
          selectionColor={c.accent}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          editable={editable}
          autoFocus={autoFocus}
          autoCapitalize={resolvedAutoCapitalize}
          autoCorrect={resolvedAutoCorrect}
          style={multiline ? { textAlignVertical: 'top' } : undefined}
        />
        {suffix ? <Text className="font-mono text-small text-muted dark:text-muted-dark ml-2">{suffix}</Text> : null}
      </View>
      {error ? (
        <Text className="font-sans text-caption text-danger dark:text-danger-dark">{error}</Text>
      ) : hint ? (
        <Text className="font-sans text-caption text-muted dark:text-muted-dark">{hint}</Text>
      ) : null}
    </View>
  );
}

/** Stepper numérique — grammes de protéines, poids, nombre de séries. */
export function Stepper({
  value, onChange, step = 5, min = 0, max = 999, unit,
}: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; unit?: string }) {
  const btn = 'h-11 w-11 items-center justify-center rounded-xl bg-surface-alt dark:bg-surface-alt-dark active:opacity-70';
  return (
    <View className="flex-row items-center gap-3">
      <Pressable className={btn} onPress={() => onChange(Math.max(min, value - step))} accessibilityLabel="Diminuer">
        <Text className="font-semi text-h3 text-text dark:text-text-dark">−</Text>
      </Pressable>
      <View className="flex-1 flex-row items-baseline justify-center gap-1">
        <Text className="font-mono-bold text-h2 text-text dark:text-text-dark">{value}</Text>
        {unit ? <Text className="font-mono text-small text-muted dark:text-muted-dark">{unit}</Text> : null}
      </View>
      <Pressable className={btn} onPress={() => onChange(Math.min(max, value + step))} accessibilityLabel="Augmenter">
        <Text className="font-semi text-h3 text-text dark:text-text-dark">+</Text>
      </Pressable>
    </View>
  );
}
