import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { IconKey } from '@/components/app-icon';
import { CartaoFace, usadoNoCartao } from '@/components/financas/cartao-face';
import { ContaForm } from '@/components/financas/conta-form';
import { ThemedText } from '@/components/themed-text';
import {
  Button, Card, Colunas, ErrorState, FloatingActionButton, IconContainer, LoadingState, PageHeader, Screen,
  SectionHeader,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { formatarReais } from '@/lib/dinheiro';
import { NOME_TIPO_CONTA, type Conta, type TipoConta } from '@/types/financas';

const ICONES: Record<TipoConta, IconKey> = {
  corrente: 'bank', poupanca: 'savings', carteira: 'wallet', investimento: 'chart', cartao: 'card',
};

export default function ContasScreen() {
  const router = useRouter();
  const { contas, versao, erro, recarregar } = useFinancas();
  const [aberta, setAberta] = useState<Conta | 'nova' | null>(null);
  const [mostrarArquivadas, setMostrarArquivadas] = useState(false);

  const ativas = contas.filter((conta) => !conta.arquivada);
  const bancos = ativas.filter((conta) => conta.tipo !== 'cartao');
  const cartoes = ativas.filter((conta) => conta.tipo === 'cartao');
  const arquivadas = contas.filter((conta) => conta.arquivada);
  const abrir = (conta: Conta) =>
    conta.tipo === 'cartao' ? router.push({ pathname: '/cartao/[id]', params: { id: conta.id } }) : setAberta(conta);

  return (
    <Screen
      ampla
      header={<PageHeader title="Contas" botao={{ title: 'Nova conta ou cartão', onPress: () => setAberta('nova') }} />}
      overlay={<FloatingActionButton accessibilityLabel="Nova conta ou cartão" onPress={() => setAberta('nova')} />}
      onRefresh={recarregar}>
      {erro ? <ErrorState message={erro} onRetry={recarregar} /> : versao === null ? <LoadingState /> : (
        <>
          <Colunas>
            <View style={styles.secao}>
              <SectionHeader title="Contas e dinheiro" />
              {bancos.map((conta) => <ContaLinha key={conta.id} conta={conta} onPress={() => abrir(conta)} />)}
            </View>
            <View style={styles.cartoes}>
              <SectionHeader title="Cartões" />
              {cartoes.length ? cartoes.map((conta) => (
                <CartaoFace key={conta.id} cartao={conta} rotulo="Usado" valor={usadoNoCartao(conta)} onPress={() => abrir(conta)} />
              )) : (
                <ThemedText type="small" themeColor="textSecondary">
                  Cadastre um cartão para acompanhar limite e faturas.
                </ThemedText>
            )}
            </View>
          </Colunas>
          {arquivadas.length ? (
            <View style={styles.secao}>
              <Button
                title={mostrarArquivadas ? 'Esconder arquivadas' : `Ver arquivadas (${arquivadas.length})`}
                variant="ghost"
                onPress={() => setMostrarArquivadas((valor) => !valor)}
              />
              {mostrarArquivadas ? arquivadas.map((conta) => <ContaLinha key={conta.id} conta={conta} onPress={() => abrir(conta)} />) : null}
            </View>
          ) : null}
        </>
      )}
      {aberta ? <ContaForm conta={aberta === 'nova' ? undefined : aberta} onClose={() => setAberta(null)} /> : null}
    </Screen>
  );
}

function ContaLinha({ conta, onPress }: { conta: Conta; onPress: () => void }) {
  const cartao = conta.tipo === 'cartao';
  const valor = formatarReais(cartao ? usadoNoCartao(conta) : conta.saldo_centavos);

  return (
    <Card onPress={onPress} accessibilityLabel={`${conta.nome}, ${cartao ? 'usado' : 'saldo'} ${valor}`} style={styles.linha}>
      <IconContainer icon={ICONES[conta.tipo]} tone={cartao ? 'purple' : 'marca'} />
      <View style={styles.flex}>
        <ThemedText type="subtitle" numberOfLines={1}>{conta.nome}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">{NOME_TIPO_CONTA[conta.tipo]}</ThemedText>
      </View>
      <ThemedText type="subtitle" themeColor={!cartao && conta.saldo_centavos < 0 ? 'danger' : 'text'}>{valor}</ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  secao: { gap: Spacing.two },
  cartoes: { gap: Spacing.three },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
});
