import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { Button, Input, Notice } from '@/components/ui';
import { mensagemDeErro } from '@/lib/erros';
import { pedirNovaSenha } from '@/services/auth-service';

export default function RecuperarSenhaScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [aviso, setAviso] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!email.trim()) return setAviso({ tone: 'error', message: 'Informe seu e-mail.' });
    setEnviando(true);
    try {
      await pedirNovaSenha(email);
      setAviso({
        tone: 'success',
        message: 'Se houver uma conta com este e-mail, o link chegará em instantes. Abra-o neste mesmo navegador.',
      });
    } catch (falha) {
      setAviso({ tone: 'error', message: mensagemDeErro(falha) });
    }
    setEnviando(false);
  }

  return (
    <AuthLayout icon="key" title="Recuperar senha" subtitle="Enviaremos um link para você criar uma nova senha.">
      <Input
        label="E-mail" icon="mail" value={email} onChangeText={setEmail} placeholder="seu@email.com"
        autoCapitalize="none" autoComplete="email" keyboardType="email-address" onSubmitEditing={enviar}
      />
      {aviso ? <Notice {...aviso} /> : null}
      <Button title="Enviar link" onPress={enviar} loading={enviando} />
      <Button title="Voltar para o login" variant="ghost" onPress={() => router.replace('/login')} />
    </AuthLayout>
  );
}
