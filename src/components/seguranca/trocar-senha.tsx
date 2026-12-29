import { useState } from 'react';

import { BottomSheet, Button, Input, Notice } from '@/components/ui';
import { mensagemDeErro } from '@/lib/erros';
import { confirmarSenha, SENHA_MINIMA, trocarSenha } from '@/services/auth-service';

export function TrocarSenha({ onClose, onConcluir }: { onClose: () => void; onConcluir: () => void }) {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (enviando) return;
    if (!atual) return setErro('Informe sua senha atual.');
    if (nova.length < SENHA_MINIMA) return setErro(`A nova senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`);
    setErro(null);
    setEnviando(true);
    try {
      await confirmarSenha(atual);
      await trocarSenha(nova, atual);
      onConcluir();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setEnviando(false);
  }

  return (
    <BottomSheet
      visible
      title="Trocar senha"
      onClose={onClose}
      footer={<Button title="Salvar nova senha" onPress={enviar} loading={enviando} />}>
      <Input label="Senha atual" icon="lock" password value={atual} onChangeText={setAtual} autoComplete="current-password" />
      <Input
        label="Nova senha" icon="key" password value={nova} onChangeText={setNova} autoComplete="new-password"
        helperText={`Mínimo de ${SENHA_MINIMA} caracteres. Os outros aparelhos serão desconectados.`} onSubmitEditing={enviar}
      />
      {erro ? <Notice tone="error" message={erro} /> : null}
    </BottomSheet>
  );
}
