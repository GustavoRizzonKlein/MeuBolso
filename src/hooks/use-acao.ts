import { useState } from 'react';

import { useFinancas } from '@/contexts/financas-context';
import { mensagemDeErro } from '@/lib/erros';

/** Executa uma alteração com estado de envio e erro; no sucesso, atualiza o app todo. */
export function useAcao() {
  const { recarregar } = useFinancas();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function executar(acao: () => Promise<void>, aoConcluir?: () => void) {
    if (enviando) return;
    setEnviando(true);
    setErro(null);
    try {
      await acao();
      recarregar();
      aoConcluir?.();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  return { executar, enviando, erro, setErro };
}
