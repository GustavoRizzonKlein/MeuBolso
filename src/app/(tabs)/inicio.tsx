import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LancamentoForm } from '@/components/financas/lancamento-form';
import { LancamentoItem } from '@/components/financas/lancamento-item';
import { PagarFatura } from '@/components/financas/pagar-fatura';
import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import {
  Button, Card, Colunas, EmptyState, ErrorState, FloatingActionButton, IconContainer, LoadingState, Notice, PageHeader, Screen,
  SectionHeader,
} from '@/components/ui';
import { Degrades, Palette, Radius, Shadows, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { useConsulta } from '@/hooks/use-consulta';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import { faturasAPagar, type FaturaAPagar } from '@/lib/cartao';
import { formatarDiaMes, hoje, mesAtual, mesDe, somarDias } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import {
  listarFaturas, listarPendentes, listarResumo, listarUltimos, marcarComoPago,
} from '@/services/financas-service';
import type { Lancamento } from '@/types/financas';

const DIAS_DE_AVISO = 7;

function textoDoPrazo(data: string): string {
  const agora = hoje();
  if (data < agora) return `Venceu em ${formatarDiaMes(data)}`;
  if (data === agora) return 'Vence hoje';
  return `Vence em ${formatarDiaMes(data)}`;
}

export default function InicioScreen() {
  const router = useRouter();
  const larga = useTelaLarga();
  const { usuario } = useAuth();
  const { contas } = useFinancas();
  const [aberto, setAberto] = useState<Lancamento | 'novo' | null>(null);
  const [fatura, setFatura] = useState<FaturaAPagar | null>(null);
  const pagamento = useAcao();

  const agora = hoje();
  const limite = somarDias(agora, DIAS_DE_AVISO);
  const { dados, erro, recarregar } = useConsulta(agora, async () => {
    const [resumo, pendentes, faturas, ultimos] = await Promise.all([
      listarResumo(mesAtual(), mesAtual()),
      listarPendentes(limite),
      listarFaturas(mesDe(limite)),
      listarUltimos(agora),
    ]);
    return { resumo, pendentes, faturas, ultimos };
  });

  const saldo = contas
    .filter((conta) => conta.tipo !== 'cartao' && !conta.arquivada)
    .reduce((soma, conta) => soma + conta.saldo_centavos, 0);
  const total = (tipo: 'receita' | 'despesa') =>
    (dados?.resumo ?? []).filter((linha) => linha.tipo === tipo).reduce((soma, linha) => soma + linha.total_centavos, 0);
  const abertas = faturasAPagar(dados?.faturas ?? [], contas, limite);
  const temPendencia = abertas.length > 0 || Boolean(dados?.pendentes.length);

  return (
    <Screen
      ampla
      header={
        <PageHeader
          title={`Olá, ${usuario?.nome.split(' ')[0] ?? ''}`}
          action={larga ? undefined : { icon: 'profile', accessibilityLabel: 'Abrir perfil', onPress: () => router.push('/perfil') }}
        />
      }
      overlay={<FloatingActionButton accessibilityLabel="Novo lançamento" onPress={() => setAberto('novo')} />}
      onRefresh={recarregar}>
      {erro ? <ErrorState message={erro} onRetry={recarregar} /> : !dados ? <LoadingState rows={4} /> : (
        <>
          <View style={[styles.saldo, larga && styles.saldoLargo]}>
            <View style={larga && styles.flex}>
              <ThemedText type="small" style={styles.claro}>Saldo nas contas</ThemedText>
              <ThemedText style={styles.valorSaldo} numberOfLines={1} adjustsFontSizeToFit>{formatarReais(saldo)}</ThemedText>
            </View>
            <View style={[styles.totais, larga && styles.flex]}>
              <Total icone="up" rotulo="Receitas do mês" valor={total('receita')} />
              <Total icone="down" rotulo="Despesas do mês" valor={total('despesa')} />
            </View>
          </View>

          <Colunas>
            {temPendencia ? (
              <View style={styles.secao}>
                <SectionHeader title="A vencer" />
                {pagamento.erro ? <Notice tone="error" message={pagamento.erro} /> : null}
                <Card style={styles.lista}>
                  {abertas.map((item) => (
                    <Pendencia
                    key={`${item.cartao.id}${item.mes}`}
                    icone="card"
                    titulo={`Fatura ${item.cartao.nome}`}
                    data={item.vencimento}
                    valor={item.restante}
                    acao="Pagar"
                    onPress={() => setFatura(item)}
                  />
                ))}
                  {dados.pendentes.map((item) => (
                    <Pendencia
                    key={item.id}
                    icone={item.tipo === 'receita' ? 'up' : 'clock'}
                    titulo={item.descricao}
                    data={item.data}
                    valor={item.valor_centavos}
                    acao={item.tipo === 'receita' ? 'Recebi' : 'Paguei'}
                    ocupado={pagamento.enviando}
                    onPress={() => pagamento.executar(() => marcarComoPago(item.id))}
                  />
                ))}
                </Card>
              </View>
          ) : null}

            <View style={styles.secao}>
              <SectionHeader title="Últimos lançamentos" actionLabel="Ver todos" onActionPress={() => router.push('/lancamentos')} />
              {dados.ultimos.length ? (
                <Card style={styles.lista}>
                  {dados.ultimos.map((item) => <LancamentoItem key={item.id} item={item} onPress={() => setAberto(item)} />)}
                </Card>
            ) : (
              <EmptyState
                icon="wallet"
                title="Comece por aqui"
                description="Cadastre suas contas na aba Contas e registre seu primeiro lançamento."
                actionLabel="Novo lançamento"
                onAction={() => setAberto('novo')}
              />
            )}
            </View>
          </Colunas>
        </>
      )}
      {aberto ? <LancamentoForm item={aberto === 'novo' ? undefined : aberto} onClose={() => setAberto(null)} /> : null}
      {fatura ? <PagarFatura fatura={fatura} onClose={() => setFatura(null)} /> : null}
    </Screen>
  );
}

function Total({ icone, rotulo, valor }: { icone: 'up' | 'down'; rotulo: string; valor: number }) {
  return (
    <View style={styles.total}>
      <View style={styles.rotulo}>
        <AppIcon name={icone} color={Palette.white} size={14} />
        <ThemedText type="caption" style={styles.claro}>{rotulo}</ThemedText>
      </View>
      <ThemedText type="subtitle" style={styles.claro} numberOfLines={1} adjustsFontSizeToFit>{formatarReais(valor)}</ThemedText>
    </View>
  );
}

type PendenciaProps = {
  icone: 'card' | 'up' | 'clock';
  titulo: string;
  data: string;
  valor: number;
  acao: string;
  ocupado?: boolean;
  onPress: () => void;
};

function Pendencia({ icone, titulo, data, valor, acao, ocupado, onPress }: PendenciaProps) {
  const atrasada = data < hoje();
  return (
    <View style={styles.pendencia}>
      <IconContainer icon={icone} tone={atrasada ? 'danger' : icone === 'up' ? 'marca' : 'yellow'} />
      <View style={styles.flex}>
        <ThemedText type="subtitle" numberOfLines={1}>{titulo}</ThemedText>
        <ThemedText type="small" themeColor={atrasada ? 'danger' : 'textSecondary'}>
          {formatarReais(valor)} · {icone === 'up' ? `Previsto para ${formatarDiaMes(data)}` : textoDoPrazo(data)}
        </ThemedText>
      </View>
      <Button
        title={acao}
        variant="secondary"
        size="small"
        fullWidth={false}
        disabled={ocupado}
        accessibilityHint={titulo}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  saldo: { ...Degrades.destaque, ...Shadows.destaque, borderRadius: Radius.xlarge, padding: Spacing.four, gap: Spacing.four },
  saldoLargo: { flexDirection: 'row', alignItems: 'center', padding: Spacing.five },
  claro: { color: Palette.white },
  valorSaldo: { color: Palette.white, fontSize: 42, lineHeight: 52, fontWeight: '700', letterSpacing: -1.2, fontVariant: ['tabular-nums'] },
  totais: { flexDirection: 'row', gap: Spacing.two },
  total: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.one,
    padding: Spacing.three,
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: Palette.vidroBorda,
    backgroundColor: Palette.vidro,
  },
  rotulo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  secao: { gap: Spacing.two },
  lista: { paddingVertical: Spacing.one },
  pendencia: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 64, paddingVertical: Spacing.two },
});
