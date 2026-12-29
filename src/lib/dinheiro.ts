/** Todo valor circula no app como inteiro em centavos, para não haver erro de arredondamento. */

export function formatarNumero(centavos: number): string {
  const absoluto = Math.abs(Math.round(centavos));
  const reais = String(Math.floor(absoluto / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${centavos < 0 ? '-' : ''}${reais},${String(absoluto % 100).padStart(2, '0')}`;
}

export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  return `${sinal}R$ ${formatarNumero(Math.abs(centavos))}`;
}

/** Forma curta para eixos de gráfico: 950 / 1,2 mil / 15 mil / 2 mi. */
export function formatarCurto(centavos: number): string {
  const reais = centavos / 100;
  const curto = (valor: number) => String(Math.round(valor * 10) / 10).replace('.', ',');
  if (Math.abs(reais) >= 1_000_000) return `${curto(reais / 1_000_000)} mi`;
  if (Math.abs(reais) >= 1_000) return `${curto(reais / 1_000)} mil`;
  return curto(reais);
}

export function lerCentavos(texto: string, permiteNegativo = false): number {
  // 11 dígitos = até R$ 999 milhões, bem dentro do inteiro seguro.
  const valor = Number(texto.replace(/\D/g, '').slice(0, 11));
  return permiteNegativo && texto.includes('-') ? -valor : valor;
}
