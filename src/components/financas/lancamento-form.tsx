import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { EscolhaCategoria } from '@/components/financas/escolha-categoria';
import { ThemedText } from '@/components/themed-text';
import {
  BottomSheet, Button, CampoData, CampoValorDestaque, ConfirmDialog, Input, Notice, SegmentedControl, Select,
} from '@/components/ui';
import { MinTouchSize, Palette, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { hoje, nomeDoDia } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { criarRecorrencia, excluirLancamento, salvarLancamento } from '@/services/financas-service';
import { NOME_FREQUENCIA, NOME_TIPO_CONTA, type Frequencia, type Lancamento, type TipoLancamento } from '@/types/financas';

type Repeticao = 'nao' | 'parcelado' | Frequencia;

const TIPOS: { value: TipoLancamento; label: string }[] = [
  { value: 'despesa', label: 'Despesa' },
  { value: 'receita', label: 'Receita' },
  { value: 'transferencia', label: 'Transferir' },
];

const REPETICOES: { value: Repeticao; label: string }[] = [
  { value: 'nao', label: 'Não repete' },
  { value: 'parcelado', label: 'Parcelado' },
  { value: 'mensal', label: NOME_FREQUENCIA.mensal },
  { value: 'semanal', label: NOME_FREQUENCIA.semanal },
  { value: 'anual', label: NOME_FREQUENCIA.anual },
];

type Props = {
  /** Sem `item`, o formulário cria um lançamento novo. */
  item?: Lancamento;
  repeticaoInicial?: Repeticao;
  onClose: () => void;
};

/** Monte só quando for abrir: o estado inicial vem de `item`. */
export function LancamentoForm({ item, repeticaoInicial = 'nao', onClose }: Props) {
  const { contas, categorias, habitos } = useFinancas();
  const { executar, enviando, erro, setErro } = useAcao();

  // Contas arquivadas só aparecem se o lançamento já as usa.
  const disponiveis = contas.filter(
    (conta) => !conta.arquivada || conta.id === item?.conta_id || conta.id === item?.conta_destino_id,
  );

  // Um lançamento novo já vem com a conta usada da última vez.
  const ultimaConta = habitos.find((uso) => disponiveis.some((opcao) => opcao.id === uso.conta_id))?.conta_id;

  const [tipo, setTipo] = useState<TipoLancamento>(item?.tipo ?? 'despesa');
  const [valor, setValor] = useState(item?.valor_centavos ?? 0);
  const [descricao, setDescricao] = useState(item?.descricao ?? '');
  const [data, setData] = useState<string | null>(item?.data ?? hoje());
  const [contaId, setContaId] = useState<string | null>(item?.conta_id ?? ultimaConta ?? disponiveis[0]?.id ?? null);
  const [destinoId, setDestinoId] = useState<string | null>(item?.conta_destino_id ?? null);
  const [categoriaId, setCategoriaId] = useState<string | null>(item?.categoria_id ?? null);
  const [pago, setPago] = useState(item?.pago ?? true);
  const [repeticao, setRepeticao] = useState<Repeticao>(repeticaoInicial);
  const [parcelas, setParcelas] = useState('');
  const [detalhes, setDetalhes] = useState(Boolean(item) || repeticaoInicial !== 'nao');
  const [confirmando, setConfirmando] = useState(false);

  const transferencia = tipo === 'transferencia';
  const repete = !item && !transferencia && repeticao !== 'nao';
  const conta = contas.find((opcao) => opcao.id === contaId);
  const cartao = conta?.tipo === 'cartao';
  const numeroParcelas = Number(parcelas);

  const paraOpcao = (opcao: (typeof contas)[number]) => ({
    value: opcao.id,
    label: opcao.nome,
    description: NOME_TIPO_CONTA[opcao.tipo],
  });
  const origens = disponiveis.filter((opcao) => !transferencia || opcao.tipo !== 'cartao');

  function mudarCategoria(nova: string | null) {
    // Se a descrição era só o nome da categoria antiga, ela deve acompanhar a troca.
    const antiga = categorias.find((opcao) => opcao.id === categoriaId);
    if (antiga && descricao.trim() === antiga.nome) setDescricao('');
    setCategoriaId(nova);
  }

  function mudarTipo(novo: TipoLancamento) {
    setTipo(novo);
    setCategoriaId(null);
    if (novo === 'transferencia' && cartao) setContaId(null);
  }

  function salvar() {
    if (valor <= 0) return setErro('Informe um valor maior que zero.');
    if (!data) return setErro('Informe uma data válida.');
    if (!contaId) return setErro(transferencia ? 'Escolha a conta de origem.' : 'Escolha uma conta.');
    if (transferencia && !destinoId) return setErro('Escolha a conta de destino.');
    if (transferencia && destinoId === contaId) return setErro('A origem e o destino precisam ser diferentes.');
    if (repete && repeticao === 'parcelado' && !(numeroParcelas >= 2 && numeroParcelas <= 120)) {
      return setErro('Informe de 2 a 120 parcelas.');
    }

    const categoria = categorias.find((opcao) => opcao.id === categoriaId);
    const texto = descricao.trim() || categoria?.nome || (transferencia ? 'Transferência' : '');
    if (!texto) return setErro('Escolha uma categoria ou escreva uma descrição.');

    if (repete) {
      return executar(
        () => criarRecorrencia({
          tipo,
          descricao: texto,
          valor_centavos: valor,
          conta_id: contaId,
          categoria_id: categoriaId,
          frequencia: repeticao === 'parcelado' ? 'mensal' : repeticao,
          inicio: data,
          total_parcelas: repeticao === 'parcelado' ? numeroParcelas : null,
        }),
        onClose,
      );
    }
    return executar(
      () => salvarLancamento({
        tipo,
        descricao: texto,
        valor_centavos: valor,
        data,
        conta_id: contaId,
        conta_destino_id: transferencia ? destinoId : null,
        categoria_id: transferencia ? null : categoriaId,
        pago,
      }, item?.id),
      onClose,
    );
  }

  return (
    <BottomSheet
      visible
      title={item ? 'Editar lançamento' : 'Novo lançamento'}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Salvar" onPress={salvar} loading={enviando} />
          {item ? <Button title="Excluir" variant="ghost" icon="trash" onPress={() => setConfirmando(true)} /> : null}
        </>
      }>
      <SegmentedControl options={TIPOS} value={tipo} onChange={mudarTipo} />
      <CampoValorDestaque
        label={repete && repeticao === 'parcelado' ? 'Valor de cada parcela' : 'Valor'}
        centavos={valor}
        onChange={setValor}
        onSubmit={salvar}
        autoFocus={!item}
      />
      {transferencia ? null : (
        <EscolhaCategoria key={tipo} tipo={tipo} valor={categoriaId} onChange={mudarCategoria} />
      )}
      <Select label={transferencia ? 'Sai de' : 'Conta ou cartão'} value={contaId} onChange={setContaId} options={origens.map(paraOpcao)} />
      {transferencia ? (
        <Select
          label="Vai para"
          value={destinoId}
          onChange={setDestinoId}
          options={disponiveis.filter((opcao) => opcao.id !== contaId).map(paraOpcao)}
        />
      ) : null}
      {detalhes ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais opções"
          accessibilityHint="Mostra descrição, data e repetição"
          onPress={() => setDetalhes(true)}
          style={({ pressed }) => [styles.linha, pressed && styles.pressionado]}>
          <View style={styles.flex}>
            <ThemedText type="smallBold" style={{ color: Palette.marcaInk }}>Mais opções</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {transferencia ? 'Descrição e data' : 'Descrição, data, parcelas e repetição'} · {data ? nomeDoDia(data) : 'sem data'}
            </ThemedText>
          </View>
          <AppIcon name="chevronDown" color={Palette.marcaInk} />
        </Pressable>
      )}
      {detalhes ? (
        <>
          <Input label="Descrição" value={descricao} onChangeText={setDescricao} maxLength={120} placeholder={transferencia ? 'Transferência' : 'Opcional; sem ela, usamos a categoria'} />
          <CampoData label={repete ? 'Primeira data' : 'Data'} valor={data} onChange={setData} />
          {item || transferencia ? null : (
            <Select
              label="Repetição"
              value={repeticao}
              options={REPETICOES}
              onChange={(novo) => setRepeticao(novo as Repeticao)}
              helperText={repete && !cartao ? 'Cada vez entra como pendente; marque como pago quando pagar.' : undefined}
            />
          )}
          {repete && repeticao === 'parcelado' ? (
            <Input
              label="Número de parcelas"
              value={parcelas}
              onChangeText={(texto) => setParcelas(texto.replace(/\D/g, ''))}
              keyboardType="number-pad"
              maxLength={3}
              placeholder="Ex.: 10"
              helperText={valor > 0 && numeroParcelas >= 2 ? `Total: ${formatarReais(valor * numeroParcelas)}` : undefined}
            />
          ) : null}
          {repete || (cartao && !transferencia) ? null : (
            <View style={styles.linha}>
              <ThemedText type="smallBold" style={styles.flex}>
                {tipo === 'receita' ? 'Já recebi' : transferencia ? 'Já transferi' : 'Já paguei'}
              </ThemedText>
              <Switch
                value={pago}
                onValueChange={setPago}
                accessibilityLabel="Lançamento concluído"
                trackColor={{ true: Palette.marca, false: Palette.border }}
                thumbColor={Palette.white}
              />
            </View>
          )}
        </>
      ) : null}
      <ConfirmDialog
        visible={confirmando}
        title="Excluir lançamento?"
        message={
          item?.recorrencia_id
            ? 'Só esta ocorrência será excluída. Para encerrar a repetição, use Planejar > Fixas.'
            : 'O saldo será recalculado. Não dá para desfazer.'
        }
        confirmLabel="Excluir"
        loading={enviando}
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          if (!item) return;
          void executar(() => excluirLancamento(item.id), onClose).then(() => setConfirmando(false));
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: MinTouchSize },
  flex: { flex: 1 },
  pressionado: { opacity: 0.7 },
});
