import { StyleSheet, View } from 'react-native';

import { Palette } from '@/constants/theme';

type Props = { valor: number; total: number; cor?: string; rotulo: string };

/** Quanto de um total já foi usado. Passa de 100% só no texto, nunca na barra. */
export function BarraProgresso({ valor, total, cor = Palette.marca, rotulo }: Props) {
  const parte = total > 0 ? Math.min(Math.max(valor / total, 0), 1) : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={rotulo}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(parte * 100) }}
      style={styles.trilha}>
      <View style={[styles.barra, { width: `${parte * 100}%`, backgroundColor: cor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  trilha: { height: 8, borderRadius: 4, backgroundColor: Palette.trilha, overflow: 'hidden' },
  barra: { height: 8, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
