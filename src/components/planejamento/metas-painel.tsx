import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import {
  BarraProgresso, BottomSheet, Button, CampoData, CampoValor, Card, ConfirmDialog, EmptyState, ErrorState, Input,
  LoadingState, Notice,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useAcao } from '@/hooks/use-acao';
import { useConsulta } from '@/hooks/use-consulta';
import { formatarData, mesAtual } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { aportarMeta, excluirMeta, listarMetas, salvarMeta } from '@/services/financas-service';
import type { Meta } from '@/types/financas';

/** Quanto guardar por mês para chegar lá no prazo, contando o mês atual. */
function porMes(meta: Meta): string | null {
  const falta = meta.valor_alvo_centavos - meta.valor_atual_centavos;
  if (falta <= 0) return 'Meta alcançada!';
  if (!meta.prazo) return `Faltam ${formatarReais(falta)}`;
  const indice = (data: string) => Number(data.slice(0, 4)) * 12 + Number(data.slice(5, 7));
  const meses = indice(meta.prazo) - indice(mesAtual()) + 1;
  if (meses < 1) return `Prazo encerrado em ${formatarData(meta.prazo)}; faltam ${formatarReais(falta)}`;
  return `Guarde ${formatarReais(Math.ceil(falta / meses))} por mês até ${formatarData(meta.prazo)}`;
}

export function MetasPainel() {
  const [editando, setEditando] = useState<Meta | 'nova' | null>(null);
  const [aportando, setAportando] = useState<Meta | null>(null);
  const { dados, erro, recarregar } = useConsulta('metas', listarMetas);

  if (erro) return <ErrorState message={erro} onRetry={recarregar} />;
  if (!dados) return <LoadingState />;

  return (
    <>
      {dados.length === 0 ? (
        <EmptyState
          icon="savings"
          title="Tem um objetivo?"
          description="Crie uma meta e acompanhe quanto já guardou."
          actionLabel="Criar meta"
          onAction={() => setEditando('nova')}
        />
      ) : (
        <>
          {dados.map((meta) => (
            <Card key={meta.id} style={styles.cartao}>
              <View style={styles.linha}>
                <ThemedText type="subtitle" style={styles.flex}>{meta.nome}</ThemedText>
                <ThemedText type="smallBold">{Math.floor((meta.valor_atual_centavos / meta.valor_alvo_centavos) * 100)}%</ThemedText>
              </View>
              <BarraProgresso valor={meta.valor_atual_centavos} total={meta.valor_alvo_centavos} rotulo={meta.nome} />
              <ThemedText type="small" themeColor="textSecondary">
                {formatarReais(meta.valor_atual_centavos)} de {formatarReais(meta.valor_alvo_centavos)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{porMes(meta)}</ThemedText>
              <View style={styles.linha}>
                <Button title="Guardar ou retirar" size="small" variant="secondary" fullWidth={false} style={styles.flex} accessibilityHint={meta.nome} onPress={() => setAportando(meta)} />
                <Button title="Editar" size="small" variant="outline" fullWidth={false} accessibilityHint={meta.nome} onPress={() => setEditando(meta)} />
              </View>
            </Card>
          ))}
          <Button title="Criar meta" icon="plus" variant="secondary" onPress={() => setEditando('nova')} />
        </>
      )}
      {editando ? <MetaForm meta={editando === 'nova' ? undefined : editando} onClose={() => setEditando(null)} /> : null}
      {aportando ? <AporteForm meta={aportando} onClose={() => setAportando(null)} /> : null}
    </>
  );
}

function MetaForm({ meta, onClose }: { meta?: Meta; onClose: () => void }) {
  const { executar, enviando, erro, setErro } = useAcao();
  const [nome, setNome] = useState(meta?.nome ?? '');
  const [alvo, setAlvo] = useState(meta?.valor_alvo_centavos ?? 0);
  const [guardado, setGuardado] = useState(0);
  const [semPrazo, setSemPrazo] = useState(!meta?.prazo);
  const [prazo, setPrazo] = useState<string | null>(meta?.prazo ?? null);
  const [confirmando, setConfirmando] = useState(false);

  function salvar() {
    if (!nome.trim()) return setErro('Dê um nome para a meta.');
    if (alvo <= 0) return setErro('Informe quanto quer juntar.');
    if (!semPrazo && !prazo) return setErro('Informe uma data válida ou deixe a meta sem prazo.');
    return executar(
      () => salvarMeta({
        nome: nome.trim(),
        valor_alvo_centavos: alvo,
        prazo: semPrazo ? null : prazo,
        ...(meta ? {} : { valor_atual_centavos: guardado }),
      }, meta?.id),
      onClose,
    );
  }

  return (
    <BottomSheet
      visible
      title={meta ? 'Editar meta' : 'Nova meta'}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Salvar" onPress={salvar} loading={enviando} />
          {meta ? <Button title="Excluir" variant="ghost" icon="trash" onPress={() => setConfirmando(true)} /> : null}
        </>
      }>
      <Input label="Nome" value={nome} onChangeText={setNome} maxLength={60} placeholder="Ex.: Viagem" />
      <CampoValor label="Quanto quer juntar" centavos={alvo} onChange={setAlvo} />
      {meta ? null : <CampoValor label="Quanto já tem" centavos={guardado} onChange={setGuardado} />}
      {semPrazo ? null : <CampoData label="Prazo" valor={prazo} onChange={setPrazo} />}
      <Button
        title={semPrazo ? 'Definir um prazo' : 'Deixar sem prazo'}
        variant="ghost"
        size="small"
        onPress={() => setSemPrazo((valor) => !valor)}
      />
      <ConfirmDialog
        visible={confirmando}
        title="Excluir meta?"
        message="O valor guardado nela deixa de ser acompanhado. Suas contas não mudam."
        confirmLabel="Excluir"
        loading={enviando}
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          if (!meta) return;
          void executar(() => excluirMeta(meta.id), onClose).then(() => setConfirmando(false));
        }}
      />
    </BottomSheet>
  );
}

function AporteForm({ meta, onClose }: { meta: Meta; onClose: () => void }) {
  const { executar, enviando, erro, setErro } = useAcao();
  const [valor, setValor] = useState(0);

  function aplicar(sinal: 1 | -1) {
    if (valor <= 0) return setErro('Informe um valor maior que zero.');
    if (sinal < 0 && valor > meta.valor_atual_centavos) {
      return setErro(`Você só tem ${formatarReais(meta.valor_atual_centavos)} nesta meta.`);
    }
    return executar(() => aportarMeta(meta.id, sinal * valor), onClose);
  }

  return (
    <BottomSheet
      visible
      title={meta.nome}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Guardar" onPress={() => aplicar(1)} loading={enviando} />
          <Button title="Retirar" variant="outline" onPress={() => aplicar(-1)} disabled={enviando} />
        </>
      }>
      <CampoValor
        label="Valor"
        centavos={valor}
        onChange={setValor}
        helperText="A meta é um acompanhamento à parte: isto não muda o saldo das contas."
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  cartao: { gap: Spacing.two },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
});
