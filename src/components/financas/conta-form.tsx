import { useState } from 'react';

import { BottomSheet, Button, CampoValor, ConfirmDialog, Input, Notice, Select } from '@/components/ui';
import { useAcao } from '@/hooks/use-acao';
import { excluirConta, salvarConta } from '@/services/financas-service';
import { NOME_TIPO_CONTA, type Conta, type TipoConta } from '@/types/financas';

const TIPOS = Object.entries(NOME_TIPO_CONTA).map(([value, label]) => ({ value, label }));

const diaValido = (texto: string) => Number(texto) >= 1 && Number(texto) <= 31;

type Props = { conta?: Conta; onClose: () => void; onExcluida?: () => void };

export function ContaForm({ conta, onClose, onExcluida }: Props) {
  const { executar, enviando, erro, setErro } = useAcao();
  const [nome, setNome] = useState(conta?.nome ?? '');
  const [tipo, setTipo] = useState<TipoConta>(conta?.tipo ?? 'corrente');
  const [saldo, setSaldo] = useState(conta?.saldo_inicial_centavos ?? 0);
  const [limite, setLimite] = useState(conta?.limite_centavos ?? 0);
  const [fechamento, setFechamento] = useState(String(conta?.dia_fechamento ?? ''));
  const [vencimento, setVencimento] = useState(String(conta?.dia_vencimento ?? ''));
  const [confirmando, setConfirmando] = useState(false);
  const cartao = tipo === 'cartao';

  function salvar() {
    if (!nome.trim()) return setErro('Dê um nome para a conta.');
    if (cartao && !(diaValido(fechamento) && diaValido(vencimento))) {
      return setErro('Informe os dias de fechamento e vencimento, de 1 a 31.');
    }
    return executar(
      () => salvarConta({
        nome: nome.trim(),
        tipo,
        saldo_inicial_centavos: cartao ? 0 : saldo,
        limite_centavos: cartao ? limite : null,
        dia_fechamento: cartao ? Number(fechamento) : null,
        dia_vencimento: cartao ? Number(vencimento) : null,
      }, conta?.id),
      onClose,
    );
  }

  return (
    <BottomSheet
      visible
      title={conta ? 'Editar conta' : 'Nova conta ou cartão'}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Salvar" onPress={salvar} loading={enviando} />
          {conta ? (
            <>
              <Button
                title={conta.arquivada ? 'Reativar' : 'Arquivar'}
                variant="outline"
                disabled={enviando}
                onPress={() => executar(() => salvarConta({ arquivada: !conta.arquivada }, conta.id), onClose)}
              />
              <Button title="Excluir" variant="ghost" icon="trash" onPress={() => setConfirmando(true)} />
            </>
          ) : null}
        </>
      }>
      {/* Trocar conta por cartão mudaria o sentido dos lançamentos antigos. */}
      {conta ? null : <Select label="Tipo" value={tipo} options={TIPOS} onChange={(novo) => setTipo(novo as TipoConta)} />}
      <Input label="Nome" value={nome} onChangeText={setNome} maxLength={60} placeholder={cartao ? 'Ex.: Cartão principal' : 'Ex.: Banco do dia a dia'} />
      {cartao ? (
        <>
          <CampoValor label="Limite" centavos={limite} onChange={setLimite} />
          <Input
            label="Dia do fechamento" value={fechamento} onChangeText={(texto) => setFechamento(texto.replace(/\D/g, ''))}
            keyboardType="number-pad" maxLength={2} placeholder="Ex.: 25"
            helperText={conta ? 'Vale para as próximas compras; as antigas ficam na fatura em que estão.' : 'Compras a partir desse dia vão para a próxima fatura.'}
          />
          <Input
            label="Dia do vencimento" value={vencimento} onChangeText={(texto) => setVencimento(texto.replace(/\D/g, ''))}
            keyboardType="number-pad" maxLength={2} placeholder="Ex.: 5"
          />
        </>
      ) : (
        <CampoValor
          label="Saldo inicial" centavos={saldo} onChange={setSaldo} permiteNegativo
          helperText="Quanto havia na conta antes do primeiro lançamento. Use - para saldo negativo."
        />
      )}
      <ConfirmDialog
        visible={confirmando}
        title="Excluir conta?"
        message="Só dá para excluir uma conta sem lançamentos. Se ela já foi usada, arquive para escondê-la e manter o histórico."
        confirmLabel="Excluir"
        loading={enviando}
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          if (!conta) return;
          const concluir = () => {
            onClose();
            onExcluida?.();
          };
          void executar(() => excluirConta(conta.id), concluir).then(() => setConfirmando(false));
        }}
      />
    </BottomSheet>
  );
}
