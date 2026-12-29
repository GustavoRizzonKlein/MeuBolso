import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconButton } from '@/components/ui/page-header';
import { MinTouchSize } from '@/constants/theme';
import { nomeDoMes, somarMeses } from '@/lib/datas';

type Props = { mes: string; onChange: (mes: string) => void; maximo?: string };

export function SeletorMes({ mes, onChange, maximo }: Props) {
  const podeAvancar = !maximo || mes < maximo;
  return (
    <View style={styles.linha}>
      <IconButton icon="chevronLeft" accessibilityLabel="Mês anterior" onPress={() => onChange(somarMeses(mes, -1))} />
      <ThemedText type="subtitle" accessibilityLiveRegion="polite">{nomeDoMes(mes)}</ThemedText>
      {podeAvancar ? (
        <IconButton icon="chevronRight" accessibilityLabel="Próximo mês" onPress={() => onChange(somarMeses(mes, 1))} />
      ) : (
        <View style={styles.vazio} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vazio: { width: MinTouchSize, height: MinTouchSize },
});
