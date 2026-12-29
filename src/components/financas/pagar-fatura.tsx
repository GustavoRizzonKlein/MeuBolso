import { useState } from 'react';

import { BottomSheet, Button, CampoData, CampoValor, Notice, Select } from '@/components/ui';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import type { FaturaAPagar } from '@/lib/cartao';
import { hoje, nomeDoMes } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { salvarLancamento } from '@/services/financas-service';

/** Registra o pagamento: uma transferência da conta para o cartão, ligada à fatura. */
export function PagarFatura({ fatura, onClose }: { fatura: FaturaAPagar; onClose: () => void }) {
  const { contas } = useFinancas();
  const origens = contas.filter((conta) => conta.tipo !== 'cartao' && !conta.arquivada);
  const { executar, enviando, erro, setErro } = useAcao();
  const [contaId, setContaId] = useState<string | null>(origens[0]?.id ?? null);
  const [valor, setValor] = useState(fatura.restante);
  const [data, setData] = useState<string | null>(hoje());

  function salvar() {
    if (!contaId) return setErro('Escolha a conta usada no pagamento.');
    if (valor <= 0) return setErro('Informe um valor maior que zero.');
    if (!data) return setErro('Informe uma data válida.');
    return executar(
      () => salvarLancamento({
        tipo: 'transferencia',
        descricao: `Fatura ${fatura.cartao.nome}`,
        valor_centavos: valor,
        data,
        conta_id: contaId,
        conta_destino_id: fatura.cartao.id,
        categoria_id: null,
        pago: true,
        fatura_mes: fatura.mes,
      }),
      onClose,
    );
  }

  return (
    <BottomSheet
      visible
      title={`Pagar ${fatura.cartao.nome}`}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Registrar pagamento" onPress={salvar} loading={enviando} />
        </>
      }>
      <Notice
        tone="info"
        message={`Fatura de ${nomeDoMes(fatura.mes)}: faltam ${formatarReais(fatura.restante)}. O MeuBolso só registra; pague pelo app do seu banco.`}
      />
      <CampoValor label="Valor pago" centavos={valor} onChange={setValor} />
      <Select
        label="Conta usada"
        value={contaId}
        onChange={setContaId}
        options={origens.map((conta) => ({ value: conta.id, label: conta.nome, description: `Saldo ${formatarReais(conta.saldo_centavos)}` }))}
      />
      <CampoData label="Data do pagamento" valor={data} onChange={setData} />
    </BottomSheet>
  );
}
