import { Pressable, View } from 'react-native';

export const SESSION_TYPE_COLORS = [
  '#EF5350', // rouge
  '#FF9800', // orange
  '#FFCA28', // jaune
  '#66BB6A', // vert
  '#26A69A', // teal
  '#42A5F5', // bleu
  '#7E57C2', // violet
  '#EC407A', // rose
];

interface Props {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorSwatchPicker({ value, onChange }: Props) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {SESSION_TYPE_COLORS.map((hex) => (
        <Pressable
          key={hex}
          onPress={() => onChange(hex)}
          style={{ backgroundColor: hex }}
          className={`w-9 h-9 rounded-full ${value === hex ? 'border-2 border-text dark:border-text-dark' : ''}`}
        />
      ))}
    </View>
  );
}
