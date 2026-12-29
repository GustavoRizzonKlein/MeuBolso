import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon, iconeValido } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import {
  BarraProgresso, BottomSheet, Button, CampoValor, Card, EmptyState, ErrorState, IconContainer, LoadingState, Notice, Select,
} from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { useConsulta } from '@/hooks/use-consulta';
import { mesAtual, nomeDoMes } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { excluirOrcamento, listarOrcamentos, listarResumo, salvarOrcamento } from '@/services/financas-service';
import type { Orcamento } from '@/types/financas';

export function OrcamentoPainel() {
  const { categorias } = useFinancas();
  const mes = mesAtual();
  const [aberto, setAberto] = useState<Orcamento | 'novo' | null>(null);
  const { dados, erro, recarregar } = useConsulta(mes, async () => {
    const [orcamentos, resumo] = await Promise.all([listarOrcamentos(), listarResumo(mes, mes)]);
    return { orcamentos, resumo };
  });

  if (erro) return <ErrorState message={erro} onRetry={recarregar} />;
  if (!dados) return <LoadingState />;

  const gasto = (categoriaId: string) =>
    dados.resumo.find((linha) => linha.tipo === 'despesa' && linha.categoria_id === categoriaId)?.total_centavos ?? 0;
  const usadas = new Set(dados.orcamentos.map((item) => item.categoria_id));

  return (
    <>
      {dados.orcamentos.length === 0 ? (
        <EmptyState
          icon="target"
          title="Defina quanto quer gastar"
          description="Escolha um limite mensal por categoria e veja quanto ainda pode usar."
          actionLabel="Criar limite"
          onAction={() => setAberto('novo')}
        />
      ) : (
        <>
          <ThemedText type="small" themeColor="textSecondary">
            Gastos de {nomeDoMes(mes).toLowerCase()}, incluindo os pendentes.
          </ThemedText>
          {dados.orcamentos.map((item) => {
            const categoria = categorias.find((opcao) => opcao.id === item.categoria_id);
            const usado = gasto(item.categoria_id);
            const sobra = item.limite_centavos - usado;
            const perto = sobra >= 0 && usado >= item.limite_centavos * 0.8;
            const nome = categoria?.nome ?? 'Categoria';
            return (
              <Card key={item.id} onPress={() => setAberto(item)} accessibilityLabel={`${nome}, gasto ${formatarReais(usado)} de ${formatarReais(item.limite_centavos)}`} style={styles.cartao}>
                <View style={styles.linha}>
                  <IconContainer icon={iconeValido(categoria?.icone)} tone="peach" />
                  <View style={styles.flex}>
                    <ThemedText type="subtitle">{nome}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {formatarReais(usado)} de {formatarReais(item.limite_centavos)}
                    </ThemedText>
                  </View>
                </View>
                <BarraProgresso valor={usado} total={item.limite_centavos} cor={sobra < 0 ? Palette.errorInk : Palette.marca} rotulo={`Limite de ${nome}`} />
                <View style={styles.situacao}>
                  {sobra < 0 || perto ? <AppIcon name="warning" size={14} color={sobra < 0 ? Palette.errorInk : Palette.yellowInk} /> : null}
                  <ThemedText type="caption" style={{ color: sobra < 0 ? Palette.errorInk : perto ? Palette.yellowInk : Palette.textSecondary }}>
                    {sobra < 0 ? `Passou ${formatarReais(-sobra)} do limite` : `Restam ${formatarReais(sobra)}`}
                  </ThemedText>
                </View>
              </Card>
            );
          })}
          <Button title="Criar limite" icon="plus" variant="secondary" onPress={() => setAberto('novo')} />
        </>
      )}
      {aberto ? <OrcamentoForm item={aberto === 'novo' ? undefined : aberto} usadas={usadas} onClose={() => setAberto(null)} /> : null}
    </>
  );
}

function OrcamentoForm({ item, usadas, onClose }: { item?: Orcamento; usadas: Set<string>; onClose: () => void }) {
  const { categorias } = useFinancas();
  const { executar, enviando, erro, setErro } = useAcao();
  const [categoriaId, setCategoriaId] = useState<string | null>(item?.categoria_id ?? null);
  const [limite, setLimite] = useState(item?.limite_centavos ?? 0);
  const opcoes = categorias.filter(
    (opcao) => opcao.tipo === 'despesa' && (opcao.id === item?.categoria_id || !usadas.has(opcao.id)),
  );

  function salvar() {
    if (!categoriaId) return setErro('Escolha uma categoria.');
    if (limite <= 0) return setErro('Informe um limite maior que zero.');
    return executar(() => salvarOrcamento({ categoria_id: categoriaId, limite_centavos: limite }, item?.id), onClose);
  }

  return (
    <BottomSheet
      visible
      title={item ? 'Editar limite' : 'Novo limite'}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Salvar" onPress={salvar} loading={enviando} />
          {item ? (
            <Button title="Remover limite" variant="ghost" disabled={enviando} onPress={() => executar(() => excluirOrcamento(item.id), onClose)} />
          ) : null}
        </>
      }>
      <Select label="Categoria" value={categoriaId} onChange={setCategoriaId} options={opcoes.map((opcao) => ({ value: opcao.id, label: opcao.nome }))} />
      <CampoValor label="Limite por mês" centavos={limite} onChange={setLimite} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  cartao: { gap: Spacing.two },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
  situacao: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
});
