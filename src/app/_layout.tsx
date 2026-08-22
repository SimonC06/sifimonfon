import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colorScheme } from 'nativewind';
import { useFonts as useSpaceGrotesk, SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { useFonts as useJetBrainsMono, JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';

import '../global.css';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { LoginScreen } from '@/features/auth/LoginScreen';
import { loadThemePreference } from '@/lib/themePreference';

SplashScreen.preventAutoHideAsync();

function RootNavigation() {
  const { session, loading: authLoading } = useAuth();
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [spaceGroteskLoaded] = useSpaceGrotesk({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const [jetBrainsMonoLoaded] = useJetBrainsMono({ JetBrainsMono_500Medium, JetBrainsMono_700Bold });

  useEffect(() => {
    loadThemePreference().then((preference) => {
      colorScheme.set(preference);
      setThemeLoaded(true);
    });
  }, []);

  const loading = authLoading || !spaceGroteskLoaded || !jetBrainsMonoLoaded || !themeLoaded;

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync();
  }, [loading]);

  if (loading) return null;
  if (!session) return <LoginScreen />;
  return <Slot />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <RootNavigation />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
