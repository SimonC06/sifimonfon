import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { useThemeColors } from '@/theme';

export function BackHeader({ title }: { title: string }) {
  const c = useThemeColors();
  return (
    <View className="flex-row items-center gap-1 mt-2 mb-3">
      <Pressable onPress={() => router.back()} hitSlop={12} className="p-1 -ml-1">
        <ChevronLeft size={26} color={c.text} />
      </Pressable>
      <Text className="font-bold text-h1 tracking-[-0.7px] text-text dark:text-text-dark">{title}</Text>
    </View>
  );
}
