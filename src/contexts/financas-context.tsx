import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { mensagemDeErro } from '@/lib/erros';
import { gerarRecorrencias, horizonte, listarCategorias, listarContas } from '@/services/financas-service';
import type { Categoria, Conta } from '@/types/financas';

type Carga = { usuarioId: string; versao: number; contas: Conta[]; categorias: Categoria[]; erro: string | null };

type Valor = {
  /** Muda depois de cada recarga; `useConsulta` refaz as buscas quando ela muda. */
  versao: number | null;
  contas: Conta[];
  categorias: Categoria[];
  erro: string | null;
  recarregando: boolean;
  /** Chame depois de qualquer alteração: atualiza saldos, listas e gráficos de todas as telas. */
  recarregar: () => void;
};

const FinancasContext = createContext<Valor | null>(null);

export function FinancasProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const usuarioId = usuario?.id;
  const [pedido, setPedido] = useState(0);
  const [carga, setCarga] = useState<Carga | null>(null);

  const recarregar = useCallback(() => setPedido((atual) => atual + 1), []);

  useEffect(() => {
    if (!usuarioId) return;
    let ativo = true;

    async function carregar(id: string) {
      try {
        // Antes de tudo: as contas fixas precisam existir para as telas as mostrarem.
        await gerarRecorrencias(horizonte());
        const [contas, categorias] = await Promise.all([listarContas(), listarCategorias()]);
        if (ativo) setCarga({ usuarioId: id, versao: pedido, contas, categorias, erro: null });
      } catch (erro) {
        if (!ativo) return;
        setCarga((anterior) => ({
          usuarioId: id,
          versao: pedido,
          contas: anterior?.usuarioId === id ? anterior.contas : [],
          categorias: anterior?.usuarioId === id ? anterior.categorias : [],
          erro: mensagemDeErro(erro),
        }));
      }
    }

    void carregar(usuarioId);
    return () => {
      ativo = false;
    };
  }, [usuarioId, pedido]);

  // Ao voltar para o app, busca o que mudou em outro aparelho.
  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') recarregar();
    });
    return () => assinatura.remove();
  }, [recarregar]);

  // Nunca mostra os dados de quem estava logado antes.
  const atual = carga && carga.usuarioId === usuarioId ? carga : null;

  const valor = useMemo<Valor>(
    () => ({
      versao: atual?.versao ?? null,
      contas: atual?.contas ?? [],
      categorias: atual?.categorias ?? [],
      erro: atual?.erro ?? null,
      recarregando: Boolean(atual) && atual?.versao !== pedido,
      recarregar,
    }),
    [atual, pedido, recarregar],
  );

  return <FinancasContext value={valor}>{children}</FinancasContext>;
}

export function useFinancas() {
  const contexto = use(FinancasContext);
  if (!contexto) throw new Error('useFinancas deve ser usado dentro de FinancasProvider.');
  return contexto;
}
