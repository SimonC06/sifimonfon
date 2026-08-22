import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
        <Text className="text-2xl font-bold text-text dark:text-text-dark mb-2">GymTracker</Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor="#9A9CAA"
          autoCapitalize="none"
          keyboardType="email-address"
          className="h-12 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Mot de passe"
          placeholderTextColor="#9A9CAA"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          className="h-12 px-4 rounded-lg bg-surface dark:bg-surface-dark border border-border dark:border-border-dark text-text dark:text-text-dark"
        />

        {error && <Text className="text-danger dark:text-danger-dark">{error}</Text>}

        <Pressable
          onPress={handleSubmit}
          disabled={loading || !email || !password}
          className="h-12 rounded-lg bg-accent dark:bg-accent-dark items-center justify-center disabled:opacity-50">
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-onAccent dark:text-onAccent-dark font-semibold">
              {mode === 'signIn' ? 'Se connecter' : "S'inscrire"}
            </Text>
          )}
        </Pressable>

        <Pressable onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}>
          <Text className="text-accent dark:text-accent-dark text-center">
            {mode === 'signIn' ? "Pas de compte ? S'inscrire" : 'Déjà un compte ? Se connecter'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
