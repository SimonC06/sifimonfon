import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/BackHeader';
import { Button, Card, InlineAlert, TextField } from '@/components/ui';
import { getMyProfile, setProteinPerKg } from '@/data/repositories/profileRepository';

export default function ProteinSettingsScreen() {
  const [ratioInput, setRatioInput] = useState('1.8');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyProfile().then((profile) => setRatioInput(String(profile.proteinPerKg)));
  }, []);

  async function handleSave() {
    setError(null);
    const value = Number(ratioInput.replace(',', '.'));
    if (Number.isNaN(value) || value <= 0) {
      setError('Ratio invalide');
      return;
    }
    setSaving(true);
    try {
      await setProteinPerKg(value);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <ScrollView className="flex-1 px-4 pt-4" contentContainerClassName="pb-6 gap-4">
        <BackHeader title="Objectif protéines" />

        <Card className="gap-3">
          <TextField
            label="Grammes par kg de poids de corps"
            value={ratioInput}
            onChangeText={setRatioInput}
            keyboardType="decimal-pad"
            hint="Utilisé pour calculer ton objectif journalier."
          />
          {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}
          <Button title={saved ? 'Enregistré ✓' : 'Enregistrer'} onPress={handleSave} loading={saving} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
