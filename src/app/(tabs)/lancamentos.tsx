import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { LancamentoForm } from '@/components/financas/lancamento-form';
import { LancamentoItem } from '@/components/financas/lancamento-item';
import { ThemedText } from '@/components/themed-text';
import {
  Card, Chip, EmptyState, ErrorState, FloatingActionButton, LoadingState, PageHeader, Screen, SearchInput, SeletorMes,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useConsulta } from '@/hooks/use-consulta';
import { mesAtual, nomeDoDia, somarMeses } from '@/lib/datas';
import { listarLancamentos } from '@/services/financas-service';
import type { Lancamento, TipoLancamento } from '@/types/financas';

const FILTROS: { value: TipoLancamento | 'todos' | 'pendentes'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'despesa', label: 'Despesas' },
  { value: 'receita', label: 'Receitas' },
  { value: 'transferencia', label: 'Transferências' },
  { value: 'pendentes', label: 'Pendentes' },
];

function agruparPorDia(itens: Lancamento[]): [string, Lancamento[]][] {
  const dias = new Map<string, Lancamento[]>();
  for (const item of itens) dias.set(item.data, [...(dias.get(item.data) ?? []), item]);
  return [...dias];
}

const semAcento = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function LancamentosScreen() {
  const [mes, setMes] = useState(mesAtual);
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]['value']>('todos');
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState<Lancamento | 'novo' | null>(null);
  const { dados, erro, carregando, recarregar } = useConsulta(mes, () => listarLancamentos(mes));

  const visiveis = (dados ?? []).filter(
    (item) =>
      (filtro === 'todos' || (filtro === 'pendentes' ? !item.pago : item.tipo === filtro)) &&
      semAcento(item.descricao).includes(semAcento(busca.trim())),
  );
  const filtrando = filtro !== 'todos' || busca.trim() !== '';

  return (
    <Screen
      header={<PageHeader title="Extrato" />}
      overlay={<FloatingActionButton accessibilityLabel="Novo lançamento" onPress={() => setAberto('novo')} />}
      onRefresh={recarregar}>
      <SeletorMes mes={mes} onChange={setMes} maximo={somarMeses(mesAtual(), 12)} />
      <SearchInput value={busca} onChangeText={setBusca} placeholder="Buscar por descrição" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtros} contentContainerStyle={styles.chips}>
        {FILTROS.map((opcao) => (
          <Chip key={opcao.value} label={opcao.label} selected={filtro === opcao.value} onPress={() => setFiltro(opcao.value)} />
        ))}
      </ScrollView>

      {erro ? <ErrorState message={erro} onRetry={recarregar} />
        : carregando ? <LoadingState rows={5} />
        : visiveis.length === 0 ? (
          <EmptyState
            icon="list"
            title={filtrando ? 'Nada encontrado' : 'Nenhum lançamento neste mês'}
            description={filtrando ? 'Tente outro filtro ou outra busca.' : 'Registre um gasto ou uma receita para começar.'}
            actionLabel={filtrando ? undefined : 'Novo lançamento'}
            onAction={() => setAberto('novo')}
          />
        ) : (
          agruparPorDia(visiveis).map(([dia, itens]) => (
            <View key={dia} style={styles.dia}>
              <ThemedText type="smallBold" themeColor="textSecondary">{nomeDoDia(dia)}</ThemedText>
              <Card style={styles.lista}>
                {itens.map((item) => <LancamentoItem key={item.id} item={item} onPress={() => setAberto(item)} />)}
              </Card>
            </View>
          ))
        )}
      {aberto ? <LancamentoForm item={aberto === 'novo' ? undefined : aberto} onClose={() => setAberto(null)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filtros: { flexGrow: 0 },
  chips: { gap: Spacing.two },
  dia: { gap: Spacing.two },
  lista: { paddingVertical: Spacing.one },
});
