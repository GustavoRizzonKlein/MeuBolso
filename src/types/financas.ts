export type TipoCategoria = 'receita' | 'despesa';
export type TipoLancamento = TipoCategoria | 'transferencia';
export type TipoConta = 'corrente' | 'poupanca' | 'carteira' | 'investimento' | 'cartao';
export type Frequencia = 'semanal' | 'mensal' | 'anual';

export type Conta = {
  id: string;
  nome: string;
  tipo: TipoConta;
  saldo_inicial_centavos: number;
  /** Os três campos abaixo só existem em cartões. */
  limite_centavos: number | null;
  dia_fechamento: number | null;
  dia_vencimento: number | null;
  arquivada: boolean;
  saldo_centavos: number;
};

export type Categoria = { id: string; nome: string; tipo: TipoCategoria; icone: string };

export type Lancamento = {
  id: string;
  tipo: TipoLancamento;
  descricao: string;
  valor_centavos: number;
  data: string;
  conta_id: string;
  conta_destino_id: string | null;
  categoria_id: string | null;
  pago: boolean;
  fatura_mes: string | null;
  recorrencia_id: string | null;
  parcela_numero: number | null;
};

export type Recorrencia = {
  id: string;
  tipo: TipoCategoria;
  descricao: string;
  valor_centavos: number;
  conta_id: string;
  categoria_id: string | null;
  frequencia: Frequencia;
  inicio: string;
  total_parcelas: number | null;
  geradas: number;
};

/** Lançamentos recentes feitos à mão, para sugerir conta e categorias. */
export type Habito = Pick<Lancamento, 'tipo' | 'conta_id' | 'categoria_id'>;

export type Orcamento = { id: string; categoria_id: string; limite_centavos: number };
export type Meta = {
  id: string;
  nome: string;
  valor_alvo_centavos: number;
  valor_atual_centavos: number;
  prazo: string | null;
};
export type Fatura = { cartao_id: string; fatura_mes: string; total_centavos: number; pago_centavos: number };
export type ResumoMensal = { mes: string; tipo: TipoCategoria; categoria_id: string | null; total_centavos: number };

export const NOME_TIPO_CONTA: Record<TipoConta, string> = {
  corrente: 'Conta corrente',
  poupanca: 'Poupança',
  carteira: 'Dinheiro',
  investimento: 'Investimento',
  cartao: 'Cartão de crédito',
};

export const NOME_FREQUENCIA: Record<Frequencia, string> = {
  semanal: 'Toda semana',
  mensal: 'Todo mês',
  anual: 'Todo ano',
};
