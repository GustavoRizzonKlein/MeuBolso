import { useState } from 'react';

import { FixasPainel } from '@/components/planejamento/fixas-painel';
import { MetasPainel } from '@/components/planejamento/metas-painel';
import { OrcamentoPainel } from '@/components/planejamento/orcamento-painel';
import { PageHeader, Screen, SegmentedControl } from '@/components/ui';
import { useFinancas } from '@/contexts/financas-context';

const ABAS = [
  { value: 'orcamento', label: 'Orçamento' },
  { value: 'metas', label: 'Metas' },
  { value: 'fixas', label: 'Fixas' },
] as const;

export default function PlanejamentoScreen() {
  const { recarregar } = useFinancas();
  const [aba, setAba] = useState<(typeof ABAS)[number]['value']>('orcamento');

  return (
    <Screen header={<PageHeader title="Planejar" />} onRefresh={recarregar}>
      <SegmentedControl options={[...ABAS]} value={aba} onChange={setAba} />
      {aba === 'orcamento' ? <OrcamentoPainel /> : aba === 'metas' ? <MetasPainel /> : <FixasPainel />}
    </Screen>
  );
}
