import { useEffect } from 'react';

import { useFinancas } from '@/contexts/financas-context';
import { atualizarLembretes } from '@/services/lembretes-service';

/** Mantém os lembretes do aparelho em dia com os vencimentos. */
export function useLembretes() {
  const { contas, versao, erro } = useFinancas();
  useEffect(() => {
    if (versao === null || erro) return;
    // Falha aqui (ex.: sem conexão) não atrapalha o uso; a próxima recarga tenta de novo.
    atualizarLembretes(contas).catch((falha) => console.warn('Lembretes não atualizados:', falha));
  }, [contas, versao, erro]);
}
