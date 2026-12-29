/** Erro cuja mensagem já foi escrita para a pessoa ler. */
export class ErroDoApp extends Error {}

type ErroDoServidor = { message?: string; code?: string };

const POR_CODIGO: Record<string, string> = {
  '23503': 'Este item está em uso e não pode ser alterado ou excluído.',
  '23505': 'Já existe um item com esse nome.',
  '23514': 'Confira os dados: há um valor, uma data ou um texto fora do limite.',
  '42501': 'Você não tem permissão para fazer isso.',
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  signup_disabled: 'O cadastro de novas contas está fechado.',
  MB002: 'Confirme sua senha para excluir a conta.',
  weak_password: 'Escolha uma senha mais forte.',
  same_password: 'A nova senha precisa ser diferente da atual.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos e tente de novo.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
};

export function mensagemDeErro(erro: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  if (erro instanceof ErroDoApp) return erro.message;
  const { code, message } = (erro ?? {}) as ErroDoServidor;
  // MB001: limite de registros. O texto vem da nossa própria função no banco.
  if (code === 'MB001' && message) return message;
  if (code && POR_CODIGO[code]) return POR_CODIGO[code];
  if (message && /network|fetch/i.test(message)) return 'Sem conexão. Verifique sua internet e tente de novo.';
  // Mensagens internas do servidor não vão para a tela: podem revelar detalhes do banco.
  return padrao;
}
