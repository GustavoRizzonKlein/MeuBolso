import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { PRINCIPAIS } from '@/constants/navegacao';
import { Degrades, Palette, Radius, Shadows } from '@/constants/theme';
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
          : { backgroundColor: Palette.barra, borderTopColor: Palette.borderSoft, height: 76, paddingTop: 6, paddingBottom: 8 },
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', lineHeight: 16 },
        tabBarIconStyle: styles.icone,
        sceneStyle: { backgroundColor: Palette.background },
      }}>
      {PRINCIPAIS.map(({ rota, titulo, icone }) => (
        <Tabs.Screen
          key={rota}
          name={rota}
          options={{
            title: titulo,
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.icone, focused && styles.ativo]}>
                <AppIcon name={icone} color={focused ? Palette.white : String(color)} size={22} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icone: { width: 52, height: 32, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  ativo: { ...Degrades.marca, ...Shadows.brilho },
});
