/**
 * Datas são texto `AAAA-MM-DD` e meses são o dia 1 (`AAAA-MM-01`), como no banco.
 * Comparar como texto já dá a ordem certa e evita surpresas de fuso horário.
 */

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function paraChave(data: Date): string {
  const ano = String(data.getFullYear()).padStart(4, '0');
  return `${ano}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
}

export function paraDate(chave: string, hora = 12): Date {
  const [ano, mes, dia] = chave.split('-').map(Number);
  return new Date(ano, mes - 1, dia, hora);
}

export const hoje = () => paraChave(new Date());
export const mesDe = (data: string) => `${data.slice(0, 7)}-01`;
export const mesAtual = () => mesDe(hoje());

export function somarDias(data: string, dias: number): string {
  const copia = paraDate(data);
  copia.setDate(copia.getDate() + dias);
  return paraChave(copia);
}

export function somarMeses(mes: string, quantidade: number): string {
  const copia = paraDate(mesDe(mes));
  copia.setMonth(copia.getMonth() + quantidade);
  return paraChave(copia);
}

export const fimDoMes = (mes: string) => somarDias(somarMeses(mes, 1), -1);

/** Dia `dia` dentro do mês, limitado ao último dia (31 em fevereiro vira 28 ou 29). */
export function diaNoMes(mes: string, dia: number): string {
  const ultimo = fimDoMes(mes);
  const desejado = `${mes.slice(0, 8)}${String(dia).padStart(2, '0')}`;
  return desejado < ultimo ? desejado : ultimo;
}

export function formatarData(data: string): string {
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

export const formatarDiaMes = (data: string) => formatarData(data).slice(0, 5);

export function nomeDoDia(data: string): string {
  const agora = hoje();
  if (data === agora) return 'Hoje';
  if (data === somarDias(agora, -1)) return 'Ontem';
  if (data === somarDias(agora, 1)) return 'Amanhã';
  const valor = paraDate(data);
  return `${DIAS[valor.getDay()]}, ${valor.getDate()} de ${MESES[valor.getMonth()]}`;
}

export function nomeDoMes(mes: string): string {
  const nome = MESES[Number(mes.slice(5, 7)) - 1];
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} de ${mes.slice(0, 4)}`;
}

export const mesCurto = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1].slice(0, 3);

export function mascararData(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  return [digitos.slice(0, 2), digitos.slice(2, 4), digitos.slice(4)].filter(Boolean).join('/');
}

export function lerData(texto: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!partes) return null;
  const chave = `${partes[3]}-${partes[2]}-${partes[1]}`;
  if (Number(partes[3]) < 1900) return null;
  // 31/02 viraria março: se não voltar igual, a data não existe.
  return paraChave(paraDate(chave)) === chave ? chave : null;
}
