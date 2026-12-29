import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ContaForm } from '@/components/financas/conta-form';
import { LancamentoForm } from '@/components/financas/lancamento-form';
import { LancamentoItem } from '@/components/financas/lancamento-item';
import { PagarFatura } from '@/components/financas/pagar-fatura';
import { ThemedText } from '@/components/themed-text';
import {
  Button, Card, EmptyState, ErrorState, LoadingState, PageHeader, Screen, SeletorMes,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useConsulta } from '@/hooks/use-consulta';
import { faturaAberta, vencimentoDaFatura } from '@/lib/cartao';
import { formatarData, formatarDiaMes } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { listarItensDaFatura } from '@/services/financas-service';
import type { Conta, Lancamento } from '@/types/financas';

export default function CartaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { contas, versao, erro, recarregar } = useFinancas();
  const cartao = contas.find((conta) => conta.id === id && conta.tipo === 'cartao');

  if (cartao) return <FaturaDoCartao cartao={cartao} />;
  return (
    <Screen header={<PageHeader title="Cartão" showBack backFallback="/contas" />}>
      {versao === null ? <LoadingState /> : <ErrorState message={erro ?? 'Cartão não encontrado.'} onRetry={recarregar} />}
    </Screen>
  );
}

function FaturaDoCartao({ cartao }: { cartao: Conta }) {
  const router = useRouter();
  const [mes, setMes] = useState(() => faturaAberta(cartao));
  const [painel, setPainel] = useState<'pagar' | 'editar' | null>(null);
  const [item, setItem] = useState<Lancamento | null>(null);
  const { dados, erro, recarregar } = useConsulta(`${cartao.id}${mes}`, () => listarItensDaFatura(cartao.id, mes));

  let total = 0;
  let pago = 0;
  for (const linha of dados ?? []) {
    if (linha.tipo === 'transferencia') pago += linha.pago ? linha.valor_centavos : 0;
    else total += linha.tipo === 'despesa' ? linha.valor_centavos : -linha.valor_centavos;
  }
  const restante = total - pago;
  const vencimento = vencimentoDaFatura(cartao, mes);
  const atual = faturaAberta(cartao);
  const situacao =
    total > 0 && restante <= 0 ? 'Paga' : mes === atual ? 'Aberta' : mes > atual ? 'Futura' : restante > 0 ? 'Fechada, a pagar' : 'Fechada';

  return (
    <Screen
      header={
        <PageHeader
          title={cartao.nome}
          subtitle="Cartão de crédito"
          showBack
          backFallback="/contas"
          action={{ icon: 'edit', accessibilityLabel: 'Editar cartão', onPress: () => setPainel('editar') }}
        />
      }
      onRefresh={recarregar}>
      <SeletorMes mes={mes} onChange={setMes} />
      {erro ? <ErrorState message={erro} onRetry={recarregar} /> : !dados ? <LoadingState /> : (
        <>
          <Card style={styles.resumo}>
            <ThemedText type="small" themeColor="textSecondary">
              {situacao} · vence em {formatarData(vencimento)}
            </ThemedText>
            <ThemedText type="display">{formatarReais(total)}</ThemedText>
            {pago > 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                Pago {formatarReais(pago)}{restante > 0 ? ` · faltam ${formatarReais(restante)}` : ''}
              </ThemedText>
            ) : null}
            {restante > 0 ? <Button title="Pagar fatura" onPress={() => setPainel('pagar')} style={styles.botao} /> : null}
          </Card>
          {dados.length ? (
            <Card style={styles.lista}>
              {dados.map((linha) => (
                <LancamentoItem
                  key={linha.id}
                  item={linha}
                  detalhe={`${formatarDiaMes(linha.data)}${linha.tipo === 'transferencia' ? ' · pagamento' : ''}`}
                  onPress={() => setItem(linha)}
                />
              ))}
            </Card>
          ) : (
            <View>
              <EmptyState icon="card" title="Fatura vazia" description="Nenhuma compra entrou nesta fatura." />
            </View>
          )}
        </>
      )}
      {painel === 'pagar' ? <PagarFatura fatura={{ cartao, mes, vencimento, restante }} onClose={() => setPainel(null)} /> : null}
      {painel === 'editar' ? (
        <ContaForm conta={cartao} onClose={() => setPainel(null)} onExcluida={() => router.replace('/contas')} />
      ) : null}
      {item ? <LancamentoForm item={item} onClose={() => setItem(null)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  resumo: { gap: Spacing.one },
  botao: { marginTop: Spacing.two },
  lista: { paddingVertical: Spacing.one },
});
