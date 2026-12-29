import { fimDoMes, mesAtual, somarMeses } from '@/lib/datas';
import { ErroDoApp, mensagemDeErro } from '@/lib/erros';
import { getSupabase } from '@/lib/supabase';
import type {
  Categoria, Conta, Fatura, Habito, Lancamento, Meta, Orcamento, Recorrencia, ResumoMensal,
} from '@/types/financas';

type Resposta<T> = PromiseLike<{ data: T | null; error: unknown }>;

async function ler<T>(consulta: Resposta<unknown>): Promise<T> {
  const { data, error } = await consulta;
  if (error) throw new ErroDoApp(mensagemDeErro(error));
  return (data ?? []) as T;
}

async function gravar(comando: Resposta<unknown>): Promise<void> {
  const { error } = await comando;
  if (error) throw new ErroDoApp(mensagemDeErro(error));
}

const tabela = (nome: string) => getSupabase().from(nome);

const CAMPOS_LANCAMENTO =
  'id,tipo,descricao,valor_centavos,data,conta_id,conta_destino_id,categoria_id,pago,fatura_mes,recorrencia_id,parcela_numero';

// ---------------------------------------------------------------- leitura

/** Último mês cujas contas fixas já são geradas ao abrir o app. */
export const horizonte = () => somarMeses(mesAtual(), 1);

export const gerarRecorrencias = (mes: string) =>
  gravar(getSupabase().rpc('gerar_recorrencias', { p_ate: fimDoMes(mes) }));

export const listarContas = () => ler<Conta[]>(tabela('contas_com_saldo').select('*').order('created_at'));

export const listarCategorias = () =>
  ler<Categoria[]>(tabela('categorias').select('id,nome,tipo,icone').order('nome'));

export const listarHabitos = () =>
  ler<Habito[]>(
    tabela('lancamentos').select('tipo,conta_id,categoria_id')
      .neq('tipo', 'transferencia').is('recorrencia_id', null)
      .order('created_at', { ascending: false }).limit(60),
  );

export async function listarLancamentos(mes: string): Promise<Lancamento[]> {
  if (mes > horizonte()) await gerarRecorrencias(mes);
  return ler(
    tabela('lancamentos').select(CAMPOS_LANCAMENTO)
      .gte('data', mes).lte('data', fimDoMes(mes))
      .order('data', { ascending: false }).order('created_at', { ascending: false }),
  );
}

export const listarPendentes = (ate: string) =>
  ler<Lancamento[]>(
    tabela('lancamentos').select(CAMPOS_LANCAMENTO).eq('pago', false).lte('data', ate).order('data'),
  );

export const listarUltimos = (ate: string) =>
  ler<Lancamento[]>(
    tabela('lancamentos').select(CAMPOS_LANCAMENTO).eq('pago', true).lte('data', ate)
      .order('data', { ascending: false }).order('created_at', { ascending: false }).limit(5),
  );

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function listarItensDaFatura(cartaoId: string, mes: string): Promise<Lancamento[]> {
  // Este id entra no texto do filtro abaixo; sem conferir, poderia injetar outras condições.
  if (!UUID.test(cartaoId)) throw new ErroDoApp('Cartão não encontrado.');
  return ler(
    tabela('lancamentos').select(CAMPOS_LANCAMENTO)
      .or(`conta_id.eq.${cartaoId},conta_destino_id.eq.${cartaoId}`)
      .eq('fatura_mes', mes).order('data', { ascending: false }),
  );
}

export const listarFaturas = (ate: string) =>
  ler<Fatura[]>(tabela('faturas').select('*').lte('fatura_mes', ate).order('fatura_mes'));

export const listarResumo = (de: string, ate: string) =>
  ler<ResumoMensal[]>(tabela('resumo_mensal').select('*').gte('mes', de).lte('mes', ate));

export const listarRecorrencias = () =>
  ler<Recorrencia[]>(
    tabela('recorrencias')
      .select('id,tipo,descricao,valor_centavos,conta_id,categoria_id,frequencia,inicio,total_parcelas,geradas')
      .order('created_at'),
  );

export const listarOrcamentos = () =>
  ler<Orcamento[]>(tabela('orcamentos').select('id,categoria_id,limite_centavos').order('created_at'));

export const listarMetas = () =>
  ler<Meta[]>(
    tabela('metas').select('id,nome,valor_alvo_centavos,valor_atual_centavos,prazo').order('created_at'),
  );

// ---------------------------------------------------------------- escrita

function salvarEm<T extends object>(nome: string) {
  return (dados: T, id?: string) =>
    gravar(id ? tabela(nome).update(dados).eq('id', id) : tabela(nome).insert(dados));
}

const excluirDe = (nome: string) => (id: string) => gravar(tabela(nome).delete().eq('id', id));

export type DadosLancamento = Pick<
  Lancamento, 'tipo' | 'descricao' | 'valor_centavos' | 'data' | 'conta_id' | 'conta_destino_id' | 'categoria_id' | 'pago'
> & { fatura_mes?: string };
export type DadosRecorrencia = Omit<Recorrencia, 'id' | 'geradas'>;

export const salvarLancamento = salvarEm<DadosLancamento>('lancamentos');
export const excluirLancamento = excluirDe('lancamentos');
export const marcarComoPago = (id: string) => gravar(tabela('lancamentos').update({ pago: true }).eq('id', id));

export const criarRecorrencia = (dados: DadosRecorrencia) => gravar(tabela('recorrencias').insert(dados));
export const encerrarRecorrencia = (id: string) =>
  gravar(getSupabase().rpc('encerrar_recorrencia', { p_id: id }));

export const salvarConta = salvarEm<Partial<Omit<Conta, 'id' | 'saldo_centavos'>>>('contas');
export const excluirConta = excluirDe('contas');

export const salvarCategoria = salvarEm<Omit<Categoria, 'id'>>('categorias');
export const excluirCategoria = excluirDe('categorias');

export const salvarOrcamento = salvarEm<Omit<Orcamento, 'id'>>('orcamentos');
export const excluirOrcamento = excluirDe('orcamentos');

export const salvarMeta = salvarEm<Partial<Omit<Meta, 'id'>>>('metas');
export const excluirMeta = excluirDe('metas');
export const aportarMeta = (id: string, centavos: number) =>
  gravar(getSupabase().rpc('aportar_meta', { p_id: id, p_valor_centavos: centavos }));
