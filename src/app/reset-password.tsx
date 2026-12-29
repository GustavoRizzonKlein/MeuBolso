import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { AuthLayout } from '@/components/auth-layout';
import { Button, Input, Notice } from '@/components/ui';
import { mensagemDeErro } from '@/lib/erros';
import { abrirLinkDeSenha, SENHA_MINIMA, trocarSenha } from '@/services/auth-service';

const LINK_INVALIDO = 'Link inválido ou expirado. Peça um novo no mesmo navegador em que vai abri-lo.';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [liberado, setLiberado] = useState(false);
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(code ? null : LINK_INVALIDO);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!code) return;
    abrirLinkDeSenha(code).then(() => setLiberado(true), () => setErro(LINK_INVALIDO));
  }, [code]);

  async function enviar() {
    if (senha.length < SENHA_MINIMA) return setErro(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
    setErro(null);
    setEnviando(true);
    try {
      await trocarSenha(senha);
      router.replace('/');
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  return (
    <AuthLayout icon="shield" title="Nova senha" subtitle="Crie uma nova senha para sua conta.">
      <Input
        label="Nova senha" icon="lock" password value={senha} onChangeText={setSenha} editable={liberado}
        helperText={`Mínimo de ${SENHA_MINIMA} caracteres.`} autoComplete="new-password" onSubmitEditing={enviar}
      />
      {erro ? <Notice tone="error" message={erro} /> : null}
      <Button title="Salvar nova senha" onPress={enviar} loading={enviando} disabled={!liberado} />
      <Button title="Voltar" variant="ghost" onPress={() => router.replace('/')} />
    </AuthLayout>
  );
}
