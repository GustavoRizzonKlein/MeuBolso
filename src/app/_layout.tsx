import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ErrorState, Screen } from '@/components/ui';
import { Palette } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { FinancasProvider } from '@/contexts/financas-context';
import { supabaseConfigurado } from '@/lib/supabase';

void SplashScreen.preventAutoHideAsync();

const temaNavegacao = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Palette.background,
    card: Palette.surface,
    border: Palette.border,
    primary: Palette.marca,
    text: Palette.textPrimary,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={temaNavegacao}>
      <AuthProvider>
        <FinancasProvider>
          <StatusBar style="dark" />
          <Navegacao />
        </FinancasProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function Navegacao() {
  const { usuario, carregando } = useAuth();

  useEffect(() => {
    if (!carregando) void SplashScreen.hideAsync();
  }, [carregando]);

  if (!supabaseConfigurado) {
    return (
      <Screen>
        <ErrorState
          title="Falta conectar o Supabase"
          message="Copie .env.example para .env, preencha a URL e a chave publishable do projeto e reinicie o app."
        />
      </Screen>
    );
  }
  if (carregando) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Palette.background } }}>
      <Stack.Screen name="index" />
      {/* Fora dos grupos: abrir o link do e-mail já conecta a pessoa. */}
      <Stack.Screen name="reset-password" />
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="cadastro" />
        <Stack.Screen name="recuperar-senha" />
      </Stack.Protected>
      <Stack.Protected guard={Boolean(usuario)}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="perfil" />
        <Stack.Screen name="categorias" />
        <Stack.Screen name="cartao/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
