import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTelaLarga } from '@/hooks/use-tela-larga';

/** Blocos lado a lado na tela larga e empilhados na pequena. Filhos nulos não ocupam espaço. */
export function Colunas({ children }: { children: ReactNode }) {
  const larga = useTelaLarga();
  return (
    <View style={[styles.base, larga && styles.larga]}>
      {Children.toArray(children).map((filho, indice) => (
        <View key={indice} style={larga ? styles.coluna : null}>{filho}</View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { gap: Spacing.four },
  larga: { flexDirection: 'row', alignItems: 'flex-start' },
  coluna: { flex: 1, minWidth: 0 },
});
