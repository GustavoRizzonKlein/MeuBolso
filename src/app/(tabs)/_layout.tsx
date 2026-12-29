import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { AppIcon, type IconKey } from '@/components/app-icon';
import { Palette } from '@/constants/theme';
import { useLembretes } from '@/hooks/use-lembretes';

const ABAS: { name: string; title: string; icon: IconKey }[] = [
  { name: 'inicio', title: 'Início', icon: 'home' },
  { name: 'lancamentos', title: 'Extrato', icon: 'list' },
  { name: 'planejamento', title: 'Planejar', icon: 'target' },
  { name: 'relatorios', title: 'Relatórios', icon: 'chart' },
  { name: 'contas', title: 'Contas', icon: 'wallet' },
];

export default function TabsLayout() {
  useLembretes();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Palette.marcaInk,
        tabBarInactiveTintColor: Palette.textMuted,
        tabBarStyle: {
          backgroundColor: Palette.surface,
          borderTopColor: Palette.borderSoft,
          // No navegador a altura padrão corta o texto das abas.
          ...(Platform.OS === 'web' ? { height: 62, paddingBottom: 6 } : null),
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: Palette.background },
      }}>
      {ABAS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color }) => <AppIcon name={icon} color={String(color)} size={22} /> }}
        />
      ))}
    </Tabs>
  );
}
