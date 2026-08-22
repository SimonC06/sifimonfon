import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Dumbbell } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

import {
  Button,
  Fab,
  TextField,
  Stepper,
  Card,
  SectionHeader,
  StatCard,
  GoalCard,
  ProgressBar,
  BarSparkline,
  Chip,
  StatusPill,
  ColorPicker,
  Segmented,
  ListRow,
  SwipeToDelete,
  SettingRow,
  EmptyState,
  InlineAlert,
  Skeleton,
  DayCell,
  WeekHeader,
} from '@/components/ui';
import type { SessionColorKey } from '@/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3 mb-8">
      <Text className="font-bold text-h3 text-text dark:text-text-dark">{title}</Text>
      {children}
    </View>
  );
}

export default function UiKitScreen() {
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const [text, setText] = useState('');
  const [stepperValue, setStepperValue] = useState(30);
  const [chipSelected, setChipSelected] = useState(true);
  const [colorKey, setColorKey] = useState<SessionColorKey>('orange');
  const [segment, setSegment] = useState('7j');
  const [settingOn, setSettingOn] = useState(true);
  const [rows, setRows] = useState(['Développé couché', 'Squat', 'Tractions']);

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-24">
        <View className="flex-row items-center justify-between mb-6">
          <Text className="font-bold text-h1 text-text dark:text-text-dark">UI Kit</Text>
          <Button title={colorScheme === 'dark' ? 'Light' : 'Dark'} variant="secondary" size="sm" onPress={toggleColorScheme} />
        </View>

        <Section title="Button">
          <View className="gap-2">
            <Button title="Primary" variant="primary" onPress={() => {}} />
            <Button title="Secondary" variant="secondary" onPress={() => {}} />
            <Button title="Ghost" variant="ghost" onPress={() => {}} />
            <Button title="Danger" variant="danger" onPress={() => {}} />
            <Button title="Disabled" variant="primary" disabled onPress={() => {}} />
            <Button title="Loading" variant="primary" loading onPress={() => {}} />
            <View className="flex-row gap-2">
              <Button title="Small" size="sm" onPress={() => {}} />
              <Button title="Medium" size="md" onPress={() => {}} />
              <Button title="Large" size="lg" onPress={() => {}} />
            </View>
          </View>
        </Section>

        <Section title="TextField">
          <TextField label="Nom" value={text} onChangeText={setText} placeholder="Push day" />
          <TextField label="Avec erreur" value="" onChangeText={() => {}} error="Champ requis" />
          <TextField label="Avec hint" value="" onChangeText={() => {}} hint="Optionnel" />
          <TextField label="Protéines" value="120" onChangeText={() => {}} keyboardType="decimal-pad" suffix="g" />
          <TextField label="Notes" value="" onChangeText={() => {}} multiline placeholder="Notes de séance..." />
          <Stepper value={stepperValue} onChange={setStepperValue} step={5} unit="g" />
        </Section>

        <Section title="Card">
          <Card><Text className="text-text dark:text-text-dark">Card default</Text></Card>
          <Card tone="inverse"><Text className="text-text-dark">Card inverse</Text></Card>
          <Card tone="accent"><Text className="text-accent dark:text-accent-dark">Card accent</Text></Card>
          <Card tone="dashed"><Text className="text-text dark:text-text-dark">Card dashed</Text></Card>
          <SectionHeader title="Section" action="Voir tout" onAction={() => {}} />
          <View className="flex-row gap-2">
            <StatCard label="Séances" value="12" unit="ce mois" delta={{ text: '+3', direction: 'up' }} />
            <StatCard label="Poids" value="78.4" unit="kg" delta={{ text: '-0.6', direction: 'down' }} />
          </View>
        </Section>

        <Section title="Progress">
          <GoalCard title="Protéines" value={118} goal={164} />
          <ProgressBar value={30} max={100} />
          <ProgressBar value={100} max={100} />
          <BarSparkline data={[78.4, 78.1, 78.6, 77.9, 77.5, 77.8, 77.2]} />
        </Section>

        <Section title="Chip / Pill / Picker">
          <View className="flex-row gap-2 flex-wrap">
            <Chip label="Sélectionné" selected={chipSelected} onPress={() => setChipSelected((v) => !v)} dotColor="#EE5F14" />
            <Chip label="Non sélectionné" selected={false} onPress={() => {}} />
          </View>
          <View className="flex-row gap-2 flex-wrap">
            <StatusPill status="done" />
            <StatusPill status="planned" />
            <StatusPill status="missed" />
            <StatusPill status="rest" />
          </View>
          <ColorPicker value={colorKey} onChange={setColorKey} />
          <Segmented options={['7j', '30j', '1an']} value={segment} onChange={setSegment} />
        </Section>

        <Section title="ListRow">
          <Card padded={false} className="overflow-hidden">
            {rows.map((title, i) => (
              <SwipeToDelete key={title} onDelete={() => setRows((r) => r.filter((t) => t !== title))}>
                <ListRow
                  title={title}
                  subtitle="4 séries · 8 reps"
                  accentColor="#EE5F14"
                  right={<StatusPill status="done" />}
                  last={i === rows.length - 1}
                />
              </SwipeToDelete>
            ))}
          </Card>
          <Card padded={false}>
            <SettingRow title="Notifications" description="Rappel de séance" value={settingOn} onValueChange={setSettingOn} last />
          </Card>
        </Section>

        <Section title="Feedback">
          <EmptyState
            title="Aucune séance"
            description="Ajoute ta première séance pour commencer."
            actionLabel="Ajouter"
            onAction={() => {}}
            icon={<Dumbbell size={20} color="#EE5F14" />}
          />
          <InlineAlert tone="info">Information</InlineAlert>
          <InlineAlert tone="success">Succès</InlineAlert>
          <InlineAlert tone="danger">Erreur</InlineAlert>
          <Skeleton className="h-11 w-full" />
        </Section>

        <Section title="Calendar">
          <WeekHeader />
          <View className="flex-row gap-1">
            <DayCell day={12} onPress={() => {}} />
            <DayCell day={13} selected onPress={() => {}} dots={['#EE5F14', '#4759B8']} />
            <DayCell day={14} today onPress={() => {}} />
            <DayCell day={15} muted onPress={() => {}} />
          </View>
        </Section>
      </ScrollView>

      <Fab icon={<Plus size={24} color="#FFF6F0" />} onPress={() => {}} />
    </SafeAreaView>
  );
}
