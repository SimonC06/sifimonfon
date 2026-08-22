import { Tabs } from 'expo-router';
import { Calendar, Dumbbell, Scale, Settings, Utensils } from 'lucide-react-native';
import { useColorScheme } from 'react-native';

export default function TabsLayout() {
  const scheme = useColorScheme();
  const activeColor = scheme === 'dark' ? '#818CF8' : '#4F46E5';
  const inactiveColor = scheme === 'dark' ? '#9A9CAA' : '#6B6D7A';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarStyle: { backgroundColor: scheme === 'dark' ? '#1B1E24' : '#FFFFFF' },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Calendrier', tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="types"
        options={{ title: 'Types', tabBarIcon: ({ color, size }) => <Dumbbell color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{ title: 'Nutrition', tabBarIcon: ({ color, size }) => <Utensils color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="poids"
        options={{ title: 'Poids', tabBarIcon: ({ color, size }) => <Scale color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="reglages"
        options={{ title: 'Réglages', tabBarIcon: ({ color, size }) => <Settings color={color} size={size} /> }}
      />
    </Tabs>
  );
}
