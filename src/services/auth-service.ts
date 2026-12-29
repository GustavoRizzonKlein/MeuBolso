import type { User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';

import { mensagemDeErro } from '@/lib/erros';
import { getSupabase } from '@/lib/supabase';

export type Usuario = { id: string; nome: string; email: string };

export const SENHA_MINIMA = 8;

export function paraUsuario(user: User): Usuario {
  const nome = user.user_metadata?.nome;
  const email = user.email ?? '';
  return { id: user.id, email, nome: typeof nome === 'string' && nome.trim() ? nome.trim() : email.split('@')[0] };
}

function conferir(error: unknown) {
  if (error) throw new Error(mensagemDeErro(error));
}

const normalizar = (email: string) => email.trim().toLowerCase();

export async function entrar(email: string, password: string) {
  const { error } = await getSupabase().auth.signInWithPassword({ email: normalizar(email), password });
  conferir(error);
}

/** Devolve `true` se a pessoa ainda precisa confirmar o e-mail para entrar. */
export async function cadastrar(nome: string, email: string, password: string): Promise<boolean> {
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
    redirectTo: Linking.createURL('/reset-password'),
  });
  conferir(error);
}

export async function abrirLinkDeSenha(code: string) {
  const { error } = await getSupabase().auth.exchangeCodeForSession(code);
  conferir(error);
}

export async function trocarSenha(password: string) {
  const { error } = await getSupabase().auth.updateUser({ password });
  conferir(error);
}

/** `local`: sai só deste aparelho. */
export async function sair() {
  const { error } = await getSupabase().auth.signOut({ scope: 'local' });
  conferir(error);
}

export async function excluirConta() {
  const { error } = await getSupabase().rpc('excluir_minha_conta');
  conferir(error);
  await sair().catch(() => undefined);
}
