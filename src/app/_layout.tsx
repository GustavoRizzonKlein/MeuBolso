import { DefaultTheme, Stack, ThemeProvider, usePathname } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { MenuLateral } from '@/components/menu-lateral';
import { ErrorState, Screen } from '@/components/ui';
import { PRINCIPAIS, SECUNDARIAS } from '@/constants/navegacao';
import { Palette } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { FinancasProvider } from '@/contexts/financas-context';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import { supabaseConfigurado } from '@/lib/supabase';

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
          <Navegacao />
        </FinancasProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function Navegacao() {
  const { usuario, carregando } = useAuth();
  const larga = useTelaLarga();
  const caminho = usePathname();

  useEffect(() => {
    const pagina = [...PRINCIPAIS, ...SECUNDARIAS].find((destino) => destino.href === caminho);
    document.title = pagina ? `${pagina.titulo} · MeuBolso` : 'MeuBolso';
  }, [caminho]);

  if (!supabaseConfigurado) {
    return (
      <Screen>
        <ErrorState
          title="Falta conectar o Supabase"
          message="Copie .env.example para .env, preencha a URL e a chave publishable do projeto e reinicie o servidor."
        />
      </Screen>
    );
  }
  if (carregando) return null;

  return (
    <View style={styles.pagina}>
      {usuario && larga && caminho !== '/reset-password' ? <MenuLateral /> : null}
      <View style={styles.conteudo}>
        <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: Palette.background } }}>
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pagina: { flex: 1, flexDirection: 'row', backgroundColor: Palette.background },
  conteudo: { flex: 1, minWidth: 0 },
});
