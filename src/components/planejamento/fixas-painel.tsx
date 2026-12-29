import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LancamentoForm } from '@/components/financas/lancamento-form';
import { ThemedText } from '@/components/themed-text';
import {
  Button, Card, ConfirmDialog, EmptyState, ErrorState, IconButton, IconContainer, LoadingState, Notice,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { useConsulta } from '@/hooks/use-consulta';
import { formatarData } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { encerrarRecorrencia, listarRecorrencias } from '@/services/financas-service';
import { NOME_FREQUENCIA, type Recorrencia } from '@/types/financas';

export function FixasPainel() {
  const { contas } = useFinancas();
  const [criando, setCriando] = useState(false);
  const [encerrando, setEncerrando] = useState<Recorrencia | null>(null);
  const acao = useAcao();
  const { dados, erro, recarregar } = useConsulta('fixas', listarRecorrencias);

  if (erro) return <ErrorState message={erro} onRetry={recarregar} />;
  if (!dados) return <LoadingState />;

  return (
    <>
      {acao.erro ? <Notice tone="error" message={acao.erro} /> : null}
      {dados.length === 0 ? (
        <EmptyState
          icon="repeat"
          title="Nenhuma conta fixa"
          description="Aluguel, assinaturas, salário e compras parceladas entram sozinhos todo mês."
          actionLabel="Adicionar"
          onAction={() => setCriando(true)}
        />
      ) : (
        <>
          {dados.map((item) => (
            <Card key={item.id} style={styles.linha}>
              <IconContainer icon="repeat" tone={item.tipo === 'receita' ? 'marca' : 'peach'} />
              <View style={styles.flex}>
                <ThemedText type="subtitle" numberOfLines={1}>{item.descricao}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.total_parcelas
                    ? `${item.total_parcelas} parcelas de ${formatarReais(item.valor_centavos)}`
                    : `${item.tipo === 'receita' ? 'Receita' : 'Despesa'} de ${formatarReais(item.valor_centavos)} · ${NOME_FREQUENCIA[item.frequencia].toLowerCase()}`}
                </ThemedText>
                <ThemedText type="caption" themeColor="textMuted">
                  {contas.find((conta) => conta.id === item.conta_id)?.nome ?? 'Conta'} · desde {formatarData(item.inicio)}
                </ThemedText>
              </View>
              <IconButton icon="trash" accessibilityLabel={`Encerrar ${item.descricao}`} onPress={() => setEncerrando(item)} />
            </Card>
          ))}
          <Button title="Adicionar" icon="plus" variant="secondary" onPress={() => setCriando(true)} />
        </>
      )}
      {criando ? <LancamentoForm repeticaoInicial="mensal" onClose={() => setCriando(false)} /> : null}
      <ConfirmDialog
        visible={encerrando !== null}
        title={`Encerrar ${encerrando?.descricao ?? ''}?`}
        message="As próximas ocorrências serão apagadas. O que já aconteceu ou já foi pago continua no histórico."
        confirmLabel="Encerrar"
        loading={acao.enviando}
        onCancel={() => setEncerrando(null)}
        onConfirm={() => {
          if (!encerrando) return;
          void acao.executar(() => encerrarRecorrencia(encerrando.id)).then(() => setEncerrando(null));
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  flex: { flex: 1 },
});
