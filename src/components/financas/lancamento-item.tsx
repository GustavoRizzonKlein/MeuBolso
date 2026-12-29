import { Pressable, StyleSheet, View } from 'react-native';

import { iconeValido } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { IconContainer } from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { formatarReais } from '@/lib/dinheiro';
import type { Lancamento } from '@/types/financas';

type Props = { item: Lancamento; onPress?: () => void; detalhe?: string };

export function LancamentoItem({ item, onPress, detalhe }: Props) {
  const { contas, categorias } = useFinancas();
  const nomeConta = (id: string | null) => contas.find((conta) => conta.id === id)?.nome ?? 'Conta';
  const categoria = categorias.find((opcao) => opcao.id === item.categoria_id);
  const transferencia = item.tipo === 'transferencia';
  const receita = item.tipo === 'receita';

  const legenda =
    detalhe ??
    (transferencia
      ? `${nomeConta(item.conta_id)} para ${nomeConta(item.conta_destino_id)}`
      : `${categoria?.nome ?? 'Sem categoria'} · ${nomeConta(item.conta_id)}`);
  const valor = `${receita ? '+' : transferencia ? '' : '-'}${formatarReais(item.valor_centavos)}`;

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${item.descricao}, ${valor}, ${legenda}${item.pago ? '' : ', pendente'}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.linha, pressed && styles.pressionado]}>
      <IconContainer
        icon={transferencia ? 'transfer' : iconeValido(categoria?.icone)}
        tone={receita ? 'marca' : transferencia ? 'neutral' : 'peach'}
      />
      <View style={styles.texto}>
        <ThemedText type="subtitle" numberOfLines={1}>{item.descricao}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>{legenda}</ThemedText>
      </View>
      <View style={styles.direita}>
        <ThemedText type="subtitle" style={[styles.numero, receita && { color: Palette.marcaInk }]}>{valor}</ThemedText>
        {item.pago ? null : (
          <ThemedText type="caption" style={{ color: Palette.yellowInk }}>
            {receita ? 'A receber' : 'Pendente'}
          </ThemedText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 60, paddingVertical: Spacing.two },
  pressionado: { opacity: 0.7 },
  texto: { flex: 1 },
  direita: { alignItems: 'flex-end' },
  numero: { fontVariant: ['tabular-nums'] },
});
