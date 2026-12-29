import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import {
  BottomSheet, Button, CampoData, CampoValor, ConfirmDialog, Input, Notice, SegmentedControl, Select,
} from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { hoje } from '@/lib/datas';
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
  const { contas, categorias } = useFinancas();
  const { executar, enviando, erro, setErro } = useAcao();

  // Contas arquivadas só aparecem se o lançamento já as usa.
  const disponiveis = contas.filter(
    (conta) => !conta.arquivada || conta.id === item?.conta_id || conta.id === item?.conta_destino_id,
  );

  const [tipo, setTipo] = useState<TipoLancamento>(item?.tipo ?? 'despesa');
  const [valor, setValor] = useState(item?.valor_centavos ?? 0);
  const [descricao, setDescricao] = useState(item?.descricao ?? '');
  const [data, setData] = useState<string | null>(item?.data ?? hoje());
  const [contaId, setContaId] = useState<string | null>(item?.conta_id ?? disponiveis[0]?.id ?? null);
  const [destinoId, setDestinoId] = useState<string | null>(item?.conta_destino_id ?? null);
  const [categoriaId, setCategoriaId] = useState<string | null>(item?.categoria_id ?? null);
  const [pago, setPago] = useState(item?.pago ?? true);
  const [repeticao, setRepeticao] = useState<Repeticao>(repeticaoInicial);
  const [parcelas, setParcelas] = useState('');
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
    if (!texto) return setErro('Escreva uma descrição ou escolha uma categoria.');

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
      <CampoValor label={repete && repeticao === 'parcelado' ? 'Valor de cada parcela' : 'Valor'} centavos={valor} onChange={setValor} />
      <Input label="Descrição" value={descricao} onChangeText={setDescricao} maxLength={120} placeholder="Ex.: Compras da semana" />
      {transferencia ? null : (
        <Select
          label="Categoria"
          placeholder="Sem categoria"
          value={categoriaId}
          onChange={setCategoriaId}
          options={categorias.filter((opcao) => opcao.tipo === tipo).map((opcao) => ({ value: opcao.id, label: opcao.nome }))}
        />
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
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 44 },
  flex: { flex: 1 },
});
