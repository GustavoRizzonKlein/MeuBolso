import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, ConfirmDialog, IconContainer, Notice, PageHeader, Screen } from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import { mensagemDeErro } from '@/lib/erros';
import { excluirConta, sair } from '@/services/auth-service';

export default function PerfilScreen() {
  const router = useRouter();
  const { usuario } = useAuth();
  const larga = useTelaLarga();
  const [confirmando, setConfirmando] = useState(false);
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
      </Card>

      {erro ? <Notice tone="error" message={erro} /> : null}
      <View style={styles.acoes}>
        <Button
          title="Sair"
          icon="logout"
          variant="outline"
          disabled={ocupado}
          onPress={() => executar(sair)}
        />
        <Button title="Excluir minha conta" variant="ghost" disabled={ocupado} onPress={() => setConfirmando(true)} />
      </View>

      <ConfirmDialog
        visible={confirmando}
        title="Excluir sua conta?"
        message="Todos os seus lançamentos, contas, limites e metas serão apagados para sempre. Não dá para desfazer."
        confirmLabel="Excluir tudo"
        loading={ocupado}
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          void executar(excluirConta).then(() => setConfirmando(false));
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 56 },
  acoes: { gap: Spacing.two },
});
