import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { Button, Input, Notice } from '@/components/ui';
import { mensagemDeErro } from '@/lib/erros';
import { cadastrar, SENHA_MINIMA } from '@/services/auth-service';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CadastroScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!nome.trim()) return setErro('Informe seu nome.');
    if (!EMAIL.test(email.trim())) return setErro('Informe um e-mail válido.');
    if (senha.length < SENHA_MINIMA) return setErro(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
    setErro(null);
    setEnviando(true);
    try {
      setConfirmar(await cadastrar(nome, email, senha));
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  if (confirmar) {
    return (
      <AuthLayout
        icon="mail"
        title="Confirme seu e-mail"
        subtitle={`Enviamos um link para ${email.trim()}. Abra-o e depois volte aqui para entrar.`}>
        <Button title="Ir para o login" onPress={() => router.replace('/login')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout showLogo title="Criar conta" subtitle="Leva menos de um minuto.">
      <Input label="Nome" icon="profile" value={nome} onChangeText={setNome} autoComplete="name" placeholder="Como quer ser chamado" />
      <Input
        label="E-mail" icon="mail" value={email} onChangeText={setEmail} placeholder="seu@email.com"
        autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress"
      />
      <Input
        label="Senha" icon="lock" password value={senha} onChangeText={setSenha} placeholder="Crie uma senha"
        helperText={`Mínimo de ${SENHA_MINIMA} caracteres.`} autoComplete="new-password" textContentType="newPassword"
        returnKeyType="go" onSubmitEditing={enviar}
      />
      {erro ? <Notice tone="error" message={erro} /> : null}
      <Button title="Criar conta" onPress={enviar} loading={enviando} />
      <Button title="Já tenho conta" variant="ghost" onPress={() => router.replace('/login')} />
    </AuthLayout>
  );
}
