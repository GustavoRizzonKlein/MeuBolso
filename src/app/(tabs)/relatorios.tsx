import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Evolucao } from '@/components/graficos/evolucao';
import { ThemedText } from '@/components/themed-text';
import {
  Card, Colunas, EmptyState, ErrorState, LoadingState, PageHeader, Screen, SectionHeader, SegmentedControl, SeletorMes,
} from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useConsulta } from '@/hooks/use-consulta';
import { mesAtual, somarMeses } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { horizonte, listarResumo } from '@/services/financas-service';
import type { TipoCategoria } from '@/types/financas';

const TIPOS: { value: TipoCategoria; label: string }[] = [
  { value: 'despesa', label: 'Despesas' },
  { value: 'receita', label: 'Receitas' },
];

export default function RelatoriosScreen() {
  const { categorias } = useFinancas();
  const [mes, setMes] = useState(mesAtual);
  const [tipo, setTipo] = useState<TipoCategoria>('despesa');
  const inicio = somarMeses(mes, -5);
  const { dados, erro, recarregar } = useConsulta(mes, () => listarResumo(inicio, mes));

  const somar = (quando: string, qual: TipoCategoria) =>
    (dados ?? []).filter((linha) => linha.mes === quando && linha.tipo === qual).reduce((soma, linha) => soma + linha.total_centavos, 0);
  const pontos = Array.from({ length: 6 }, (_, indice) => {
    const quando = somarMeses(inicio, indice);
    return { mes: quando, receitas: somar(quando, 'receita'), despesas: somar(quando, 'despesa') };
  });
  const { receitas, despesas } = pontos[5];
  const total = tipo === 'despesa' ? despesas : receitas;
  const fatias = (dados ?? [])
    .filter((linha) => linha.mes === mes && linha.tipo === tipo)
    .sort((a, b) => b.total_centavos - a.total_centavos);
  const maior = fatias[0]?.total_centavos ?? 1;

  return (
    <Screen ampla header={<PageHeader title="Relatórios" />} onRefresh={recarregar}>
      <SeletorMes mes={mes} onChange={setMes} maximo={horizonte()} />
      {erro ? <ErrorState message={erro} onRetry={recarregar} /> : !dados ? <LoadingState rows={4} /> : (
        <>
          <Card style={styles.resumo}>
            <Numero rotulo="Receitas" valor={receitas} />
            <Numero rotulo="Despesas" valor={despesas} />
            <Numero rotulo={receitas >= despesas ? 'Sobrou' : 'Faltou'} valor={Math.abs(receitas - despesas)} />
          </Card>

          <Colunas>
            <View style={styles.secao}>
              <SectionHeader title="Por categoria" />
              <SegmentedControl options={TIPOS} value={tipo} onChange={setTipo} />
              {fatias.length ? (
                <Card style={styles.categorias}>
                  {fatias.map((linha) => {
                  const nome = categorias.find((opcao) => opcao.id === linha.categoria_id)?.nome ?? 'Sem categoria';
                  return (
                    <View key={linha.categoria_id ?? 'sem'} style={styles.categoria}>
                      <View style={styles.rotulos}>
                        <ThemedText type="smallBold" style={styles.flex} numberOfLines={1}>{nome}</ThemedText>
                        <ThemedText type="caption" themeColor="textMuted">{Math.round((linha.total_centavos / total) * 100)}%</ThemedText>
                        <ThemedText type="smallBold" style={styles.valor}>{formatarReais(linha.total_centavos)}</ThemedText>
                      </View>
                      <View
                        style={[
                          styles.barra,
                          {
                            width: `${Math.max((linha.total_centavos / maior) * 100, 1)}%`,
                            backgroundColor: tipo === 'despesa' ? Palette.despesa : Palette.receita,
                          },
                        ]}
                      />
                    </View>
                  );
                })}
                </Card>
            ) : (
              <EmptyState icon="chart" title={`Sem ${tipo === 'despesa' ? 'despesas' : 'receitas'} neste mês`} description="O gráfico aparece assim que houver lançamentos." />
            )}
            </View>

            <View style={styles.secao}>
              <SectionHeader title="Últimos 6 meses" />
              <Card><Evolucao key={mes} pontos={pontos} /></Card>
            </View>
          </Colunas>
          <ThemedText type="caption" themeColor="textMuted">
            Inclui lançamentos pendentes. Compras no cartão contam na data da compra; pagar a fatura não conta de novo.
          </ThemedText>
        </>
      )}
    </Screen>
  );
}

function Numero({ rotulo, valor }: { rotulo: string; valor: number }) {
  return (
    <View style={styles.flex}>
      <ThemedText type="caption" themeColor="textSecondary">{rotulo}</ThemedText>
      <ThemedText type="subtitle" numberOfLines={1} adjustsFontSizeToFit>{formatarReais(valor)}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  resumo: { flexDirection: 'row', gap: Spacing.two },
  secao: { gap: Spacing.two },
  categorias: { gap: Spacing.three },
  categoria: { gap: 6 },
  rotulos: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  valor: { fontVariant: ['tabular-nums'] },
  barra: { height: 10, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
});
