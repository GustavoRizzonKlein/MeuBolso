import { useEffect, useEffectEvent, useState } from 'react';

import { useFinancas } from '@/contexts/financas-context';
import { mensagemDeErro } from '@/lib/erros';

type Resultado<T> = { chave: string; dados: T | null; erro: string | null };

/**
 * Busca dados e refaz a busca quando `chave` muda ou quando algo é alterado no app.
 * `chave` deve conter tudo de que a busca depende (ex.: o mês escolhido).
 */
export function useConsulta<T>(chave: string, buscar: () => Promise<T>) {
  const { versao, erro: erroGeral, recarregar } = useFinancas();
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);
  const executar = useEffectEvent(buscar);

  useEffect(() => {
    if (versao === null) return;
    let ativo = true;
    executar().then(
      (dados) => ativo && setResultado({ chave, dados, erro: null }),
      (erro: unknown) => ativo && setResultado({ chave, dados: null, erro: mensagemDeErro(erro) }),
    );
    return () => {
      ativo = false;
    };
  }, [chave, versao]);

  const atual = resultado?.chave === chave ? resultado : null;
  return {
    dados: atual?.dados ?? null,
    erro: atual?.erro ?? erroGeral,
    carregando: !atual,
    recarregar,
  };
}
