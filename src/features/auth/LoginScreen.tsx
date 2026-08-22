import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, InlineAlert, TextField } from '@/components/ui';
import { signInWithEmailAndPassword, signUpWithEmailAndPassword } from '@/data/repositories/authRepository';

export function LoginScreen() {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signIn') {
        await signInWithEmailAndPassword(email.trim(), password);
      } else {
        await signUpWithEmailAndPassword(email.trim(), password);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inattendue');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-bg dark:bg-bg-dark">
      <View className="flex-1 justify-center px-6 gap-4">
        <Text className="font-bold text-h1 text-text dark:text-text-dark mb-2">GymTracker</Text>

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="toi@exemple.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextField label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />

        {error ? <InlineAlert tone="danger">{error}</InlineAlert> : null}

        <Button
          title={mode === 'signIn' ? 'Se connecter' : "S'inscrire"}
          onPress={handleSubmit}
          disabled={!email || !password}
          loading={loading}
          fullWidth
        />

        <Button
          title={mode === 'signIn' ? "Pas de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
          variant="ghost"
          onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
        />
      </View>
    </SafeAreaView>
  );
}
