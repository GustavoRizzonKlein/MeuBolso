type ErroDoServidor = { message?: string; code?: string };

const POR_CODIGO: Record<string, string> = {
  '23503': 'Este item está em uso e não pode ser alterado ou excluído.',
  '23505': 'Já existe um item com esse nome.',
  '42501': 'Você não tem permissão para fazer isso.',
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  weak_password: 'Escolha uma senha mais forte.',
  same_password: 'A nova senha precisa ser diferente da atual.',
  over_email_send_rate_limit: 'Muitos e-mails enviados. Aguarde alguns minutos e tente de novo.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
};

export function mensagemDeErro(erro: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  const { code, message } = (erro ?? {}) as ErroDoServidor;
  if (code && POR_CODIGO[code]) return POR_CODIGO[code];
  if (message && /network|fetch/i.test(message)) return 'Sem conexão. Verifique sua internet e tente de novo.';
  return message || padrao;
}
