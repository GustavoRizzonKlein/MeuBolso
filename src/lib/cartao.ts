import { diaNoMes, hoje, mesDe, somarMeses } from '@/lib/datas';
import type { Conta, Fatura } from '@/types/financas';

/**
 * Mês da fatura que está recebendo compras em `data`.
 * Mesma regra de `calcular_fatura_mes` no banco, que é quem grava o valor.
 */
export function faturaAberta(cartao: Conta, data = hoje()): string {
  const fechamento = cartao.dia_fechamento ?? 1;
  const vencimento = cartao.dia_vencimento ?? 1;
  const jaFechou = Number(data.slice(8)) >= fechamento ? 1 : 0;
  const venceNoOutroMes = vencimento <= fechamento ? 1 : 0;
  return somarMeses(mesDe(data), jaFechou + venceNoOutroMes);
}

export const vencimentoDaFatura = (cartao: Conta, mes: string) => diaNoMes(mes, cartao.dia_vencimento ?? 1);

export const restanteDaFatura = (fatura: Fatura) => fatura.total_centavos - fatura.pago_centavos;

export type FaturaAPagar = { cartao: Conta; mes: string; vencimento: string; restante: number };

/** Faturas com valor em aberto que vencem até `ate`, da mais antiga para a mais nova. */
export function faturasAPagar(faturas: Fatura[], contas: Conta[], ate: string): FaturaAPagar[] {
  return faturas
    .flatMap((fatura) => {
      const cartao = contas.find((conta) => conta.id === fatura.cartao_id);
      if (!cartao) return [];
      const vencimento = vencimentoDaFatura(cartao, fatura.fatura_mes);
      return [{ cartao, mes: fatura.fatura_mes, vencimento, restante: restanteDaFatura(fatura) }];
    })
    .filter((fatura) => fatura.restante > 0 && fatura.vencimento <= ate)
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
}
