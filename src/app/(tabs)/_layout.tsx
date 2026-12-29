import { Tabs } from 'expo-router';

import { AppIcon } from '@/components/app-icon';
import { PRINCIPAIS } from '@/constants/navegacao';
import { Palette } from '@/constants/theme';
import { useTelaLarga } from '@/hooks/use-tela-larga';

export default function TabsLayout() {
  const larga = useTelaLarga();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.marcaInk,
        tabBarInactiveTintColor: Palette.textMuted,
        // Na tela larga quem navega é o menu lateral.
        tabBarStyle: larga
          ? { display: 'none' }
          : { backgroundColor: Palette.surface, borderTopColor: Palette.borderSoft, height: 62, paddingBottom: 6 },
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: Palette.background },
      }}>
      {PRINCIPAIS.map(({ rota, titulo, icone }) => (
        <Tabs.Screen
          key={rota}
          name={rota}
          options={{
            title: titulo,
            tabBarIcon: ({ color }) => <AppIcon name={icone} color={String(color)} size={22} />,
          }}
        />
      ))}
    </Tabs>
  );
}
