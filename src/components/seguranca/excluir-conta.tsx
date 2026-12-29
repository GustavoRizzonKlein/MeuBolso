import { useState } from 'react';

import { ThemedText } from '@/components/themed-text';
import { BottomSheet, Button, Input, Notice } from '@/components/ui';
import { mensagemDeErro } from '@/lib/erros';
import { excluirConta } from '@/services/auth-service';

export function ExcluirConta({ onClose }: { onClose: () => void }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!senha) return setErro('Informe sua senha.');
    setErro(null);
    setEnviando(true);
    try {
      // Ao concluir, a sessão termina e o app volta para o login.
      await excluirConta(senha);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  return (
    <BottomSheet
      visible
      title="Excluir sua conta?"
      onClose={onClose}
      footer={<Button title="Excluir tudo" variant="danger" onPress={enviar} loading={enviando} />}>
      <ThemedText themeColor="textSecondary">
        Todos os seus lançamentos, contas, limites e metas serão apagados para sempre. Não dá para desfazer.
      </ThemedText>
      <Input
        label="Digite sua senha para confirmar" icon="lock" password value={senha} onChangeText={setSenha}
        autoComplete="current-password"
      />
      {erro ? <Notice tone="error" message={erro} /> : null}
    </BottomSheet>
  );
}
