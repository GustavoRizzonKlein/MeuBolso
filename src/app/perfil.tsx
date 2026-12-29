import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { ExcluirConta } from '@/components/seguranca/excluir-conta';
import { TrocarSenha } from '@/components/seguranca/trocar-senha';
import { Button, Card, IconContainer, Notice, PageHeader, Screen } from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import { mensagemDeErro } from '@/lib/erros';
import { sair, sairDeTodos } from '@/services/auth-service';

export default function PerfilScreen() {
  const router = useRouter();
  const { usuario } = useAuth();
  const larga = useTelaLarga();
  const [painel, setPainel] = useState<'senha' | 'excluir' | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function executar(acao: () => Promise<void>) {
    setErro(null);
    setOcupado(true);
    try {
      await acao();
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    }
    setOcupado(false);
  }

  return (
    <Screen header={<PageHeader title="Perfil" showBack={!larga} />}>
      <Card style={styles.linha}>
        <IconContainer icon="profile" size="large" shape="circle" />
        <View style={styles.flex}>
          <ThemedText type="heading">{usuario?.nome}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">{usuario?.email}</ThemedText>
        </View>
      </Card>

      <Card>
        <Pressable accessibilityRole="button" onPress={() => router.push('/categorias')} style={styles.opcao}>
          <AppIcon name="tag" color={Palette.marcaInk} />
          <ThemedText style={styles.flex}>Categorias</ThemedText>
          <AppIcon name="chevronRight" color={Palette.textMuted} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setPainel('senha')} style={styles.opcao}>
          <AppIcon name="key" color={Palette.marcaInk} />
          <ThemedText style={styles.flex}>Trocar senha</ThemedText>
          <AppIcon name="chevronRight" color={Palette.textMuted} />
        </Pressable>
      </Card>

      {aviso ? <Notice tone="success" message={aviso} /> : null}
      {erro ? <Notice tone="error" message={erro} /> : null}
      <View style={styles.acoes}>
        <Button
          title="Sair"
          icon="logout"
          variant="outline"
          disabled={ocupado}
          onPress={() => executar(sair)}
        />
        <Button title="Sair de todos os aparelhos" icon="shield" variant="outline" disabled={ocupado} onPress={() => executar(sairDeTodos)} />
        <Button title="Excluir minha conta" variant="ghost" disabled={ocupado} onPress={() => setPainel('excluir')} />
      </View>

      {painel === 'senha' ? (
        <TrocarSenha
          onClose={() => setPainel(null)}
          onConcluir={() => {
            setPainel(null);
            setAviso('Senha trocada. Os outros aparelhos foram desconectados.');
          }}
        />
      ) : null}
      {painel === 'excluir' ? <ExcluirConta onClose={() => setPainel(null)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 56 },
  acoes: { gap: Spacing.two },
});
