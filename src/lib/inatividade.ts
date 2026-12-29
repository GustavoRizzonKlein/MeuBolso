/** Tempo sem uso até a sessão ser encerrada. */
export const MINUTOS_SEM_USO = 30;

const CHAVE = 'meubolso:ultimo-uso';
const LIMITE = MINUTOS_SEM_USO * 60_000;
let gravadoEm = 0;

/** O horário fica no navegador: vale entre abas e também depois de fechar e reabrir. */
export function ficouSemUso() {
  const ultimo = Number(localStorage.getItem(CHAVE));
  return ultimo > 0 && Date.now() - ultimo > LIMITE;
}

export function registrarUso(forcar = false) {
  const agora = Date.now();
  if (!forcar && agora - gravadoEm < 10_000) return;
  gravadoEm = agora;
  localStorage.setItem(CHAVE, String(agora));
}
