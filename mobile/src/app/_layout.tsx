
import { useEffect } from 'react';

import {
  Stack,
  useRouter,
  useSegments,
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from 'expo-router';

import {
  useColorScheme,
  ActivityIndicator,
  View,
} from 'react-native';

import * as SplashScreen from 'expo-splash-screen';

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

function Navegacao() {
  const { usuario, carregando } = useAuth();

  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (carregando) return;

    const primeiraRota = segments[0];

    const estaNaAutenticacao =
      primeiraRota === 'login' ||
      primeiraRota === 'cadastro';

    if (!usuario && !estaNaAutenticacao) {
      router.replace('/login');
      return;
    }

    if (usuario && estaNaAutenticacao) {
      router.replace('/(tabs)');
    }
  }, [usuario, carregando, segments, router]);

  if (carregando) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#F7F7F8',
        }}
      >
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="cadastro" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="explore" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider
      value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
    >
      <AuthProvider>
        <AnimatedSplashOverlay />
        <Navegacao />
      </AuthProvider>
    </ThemeProvider>
  );
}
