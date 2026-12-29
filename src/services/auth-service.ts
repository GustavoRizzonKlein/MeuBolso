import type { User } from '@supabase/supabase-js';

import { ErroDoApp, mensagemDeErro } from '@/lib/erros';
import { registrarUso } from '@/lib/inatividade';
import { getSupabase } from '@/lib/supabase';

export type Usuario = { id: string; nome: string; email: string };

export const SENHA_MINIMA = 12;

export function paraUsuario(user: User): Usuario {
  const nome = user.user_metadata?.nome;
  const email = user.email ?? '';
  return { id: user.id, email, nome: typeof nome === 'string' && nome.trim() ? nome.trim() : email.split('@')[0] };
}

function conferir(error: unknown) {
  if (error) throw new ErroDoApp(mensagemDeErro(error));
}

const normalizar = (email: string) => email.trim().toLowerCase();

export async function entrar(email: string, password: string) {
  registrarUso(true);
  const { error } = await getSupabase().auth.signInWithPassword({ email: normalizar(email), password });
  conferir(error);
}

/** Devolve `true` se a pessoa ainda precisa confirmar o e-mail para entrar. */
export async function cadastrar(nome: string, email: string, password: string): Promise<boolean> {
  registrarUso(true);
  const { data, error } = await getSupabase().auth.signUp({
    email: normalizar(email),
    password,
    options: { data: { nome: nome.trim() } },
  });
  conferir(error);
  return !data.session;
}

export async function pedirNovaSenha(email: string) {
  const { error } = await getSupabase().auth.resetPasswordForEmail(normalizar(email), {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  conferir(error);
}

export async function abrirLinkDeSenha(code: string) {
  registrarUso(true);
  const { error } = await getSupabase().auth.exchangeCodeForSession(code);
  conferir(error);
}

/** Troca a senha e desconecta os outros aparelhos: quem tivesse entrado com a antiga perde o acesso. */
export async function trocarSenha(password: string, atual?: string) {
  const { auth } = getSupabase();
  const { error } = await auth.updateUser({ password, ...(atual ? { current_password: atual } : {}) });
  conferir(error);
  conferir((await auth.signOut({ scope: 'others' })).error);
}

/** Prova que quem está no teclado é o dono da conta. O banco exige isso para excluí-la. */
export async function confirmarSenha(password: string) {
  const { auth } = getSupabase();
  const { data } = await auth.getSession();
  const { error } = await auth.signInWithPassword({ email: data.session?.user.email ?? '', password });
  if (error?.code === 'invalid_credentials') throw new ErroDoApp('Senha incorreta.');
  conferir(error);
}

/** `local`: sai só deste navegador. */
export async function sair() {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  conferir(error);
}

/** Encerra a sessão em todos os navegadores e aparelhos. */
export async function sairDeTodos() {
  const { error } = await getSupabase().auth.signOut({ scope: 'global' });
  conferir(error);
}

export async function excluirConta(senha: string) {
  await confirmarSenha(senha);
  const { error } = await getSupabase().rpc('excluir_minha_conta');
  conferir(error);
  await sair().catch(() => undefined);
}
