import { Link, usePathname } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { LancamentoForm } from '@/components/financas/lancamento-form';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import { PRINCIPAIS, SECUNDARIAS } from '@/constants/navegacao';
import { MinTouchSize, Palette, Radius, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';

export function MenuLateral() {
  const caminho = usePathname();
  const { versao } = useFinancas();
  const [criando, setCriando] = useState(false);

  const item = ({ rota, href, titulo, icone }: (typeof PRINCIPAIS)[number]) => {
    // A fatura de um cartão faz parte de Contas.
    const ativo = caminho === href || (rota === 'contas' && caminho.startsWith('/cartao'));
    const cor = ativo ? Palette.marcaInk : Palette.textSecondary;
    return (
      <Link key={rota} href={href} asChild>
        {/* O estilo fica dentro: `Link asChild` não aceita estilo em função. */}
        <Pressable aria-current={ativo ? 'page' : undefined}>
          {({ hovered }) => (
            <View style={[styles.item, hovered && styles.sobre, ativo && styles.ativo]}>
              <AppIcon name={icone} color={cor} size={20} />
              <ThemedText type="smallBold" style={{ color: cor }}>{titulo}</ThemedText>
            </View>
          )}
        </Pressable>
      </Link>
    );
  };

  return (
    <View role="navigation" aria-label="Menu principal" style={styles.menu}>
      <View style={styles.marca}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} alt="" />
        <ThemedText type="heading">MeuBolso</ThemedText>
      </View>
      <Button title="Novo lançamento" icon="plus" disabled={versao === null} onPress={() => setCriando(true)} />
      <ScrollView contentContainerStyle={styles.lista}>
        {PRINCIPAIS.map(item)}
        <View style={styles.divisor} />
        {SECUNDARIAS.map(item)}
      </ScrollView>
      {criando ? <LancamentoForm onClose={() => setCriando(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    width: 248,
    padding: Spacing.three,
    paddingTop: Spacing.four,
    gap: Spacing.four,
    backgroundColor: Palette.surface,
    borderRightWidth: 1,
    borderRightColor: Palette.borderSoft,
  },
  marca: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.two },
  logo: { width: 32, height: 32 },
  lista: { gap: Spacing.one },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTouchSize,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.small,
  },
  sobre: { backgroundColor: Palette.background },
  ativo: { backgroundColor: Palette.marcaLight },
  divisor: { height: 1, marginVertical: Spacing.two, backgroundColor: Palette.borderSoft },
});
