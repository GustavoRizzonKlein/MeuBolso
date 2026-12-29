import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { Button, Input, Notice } from '@/components/ui';
import { useAuth } from '@/contexts/auth-context';
import { MINUTOS_SEM_USO } from '@/lib/inatividade';
import { mensagemDeErro } from '@/lib/erros';
import { entrar } from '@/services/auth-service';

export default function LoginScreen() {
  const router = useRouter();
  const { expirou } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!email.trim() || !senha) return setErro('Informe seu e-mail e sua senha.');
    setErro(null);
    setEnviando(true);
    try {
      // Ao entrar, as rotas protegidas trocam de grupo e o app abre no início.
      await entrar(email, senha);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  return (
    <AuthLayout
      showLogo
      title="Bem-vindo!"
      subtitle="Entre para ver suas finanças."
      footer={<Button title="Criar uma conta" variant="ghost" onPress={() => router.push('/cadastro')} />}>
      {expirou ? (
        <Notice tone="info" message={`Sua sessão terminou após ${MINUTOS_SEM_USO} minutos sem uso. Entre de novo.`} />
      ) : null}
      <Input
        label="E-mail" icon="mail" value={email} onChangeText={setEmail} placeholder="seu@email.com"
        autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress"
      />
      <Input
        label="Senha" icon="lock" password value={senha} onChangeText={setSenha} placeholder="Digite sua senha"
        autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={enviar}
      />
      {erro ? <Notice tone="error" message={erro} /> : null}
      <Button title="Entrar" onPress={enviar} loading={enviando} />
      <Button title="Esqueci minha senha" variant="ghost" onPress={() => router.push('/recuperar-senha')} />
    </AuthLayout>
  );
}
