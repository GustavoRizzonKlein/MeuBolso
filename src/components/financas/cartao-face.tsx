import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { BarraProgresso } from '@/components/ui';
import { Degrades, Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { formatarReais } from '@/lib/dinheiro';
import type { Conta } from '@/types/financas';

/** A cor vem do id: cada cartão mantém a sua em todas as telas. */
const degradeDo = (cartao: Conta) =>
  Degrades.cartoes[(parseInt(cartao.id.slice(-2), 16) || 0) % Degrades.cartoes.length];

type Props = {
  cartao: Conta;
  rotulo: string;
  valor: number;
  onPress?: () => void;
  /** Substitui o uso do limite na parte de baixo. */
  children?: ReactNode;
};

/** O cartão de crédito com cara de cartão. */
export function CartaoFace({ cartao, rotulo, valor, onPress, children }: Props) {
  const conteudo = (
    <>
      <View style={styles.linha}>
        <ThemedText type="heading" style={[styles.claro, styles.flex]} numberOfLines={1}>{cartao.nome}</ThemedText>
        <AppIcon name="card" color={Palette.white} size={26} />
      </View>
      <View>
        <ThemedText type="small" style={styles.claro}>{rotulo}</ThemedText>
        <ThemedText type="display" style={[styles.claro, styles.numero]} numberOfLines={1} adjustsFontSizeToFit>
          {formatarReais(valor)}
        </ThemedText>
      </View>
      {children ?? <UsoDoLimite cartao={cartao} />}
    </>
  );
  const visual = [styles.cartao, degradeDo(cartao)];

  if (!onPress) return <View style={visual}>{conteudo}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${cartao.nome}, ${rotulo.toLowerCase()} ${formatarReais(valor)}`}
      onPress={onPress}
      style={({ pressed }) => [visual, pressed && styles.pressionado]}>
      {conteudo}
    </Pressable>
  );
}

export const usadoNoCartao = (cartao: Conta) => Math.max(0, -cartao.saldo_centavos);

function UsoDoLimite({ cartao }: { cartao: Conta }) {
  const limite = cartao.limite_centavos ?? 0;
  const usado = usadoNoCartao(cartao);
  const passou = usado > limite;
  return (
    <View style={styles.limite}>
      <BarraProgresso valor={usado} total={limite} cor={Palette.white} trilha={Palette.vidroBorda} rotulo="Limite usado" />
      <View style={styles.linha}>
        {passou ? <AppIcon name="warning" color={Palette.white} size={14} /> : null}
        <ThemedText type="caption" style={[styles.claro, styles.flex]}>
          {passou
            ? `Passou ${formatarReais(usado - limite)} do limite de ${formatarReais(limite)}`
            : `Disponível ${formatarReais(limite - usado)} de ${formatarReais(limite)}`}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    minHeight: 196,
    justifyContent: 'space-between',
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.large,
    ...Shadows.destaque,
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  claro: { color: Palette.white },
  numero: { fontVariant: ['tabular-nums'] },
  limite: { gap: Spacing.two },
  pressionado: { opacity: 0.92, transform: [{ scale: 0.99 }] },
});
