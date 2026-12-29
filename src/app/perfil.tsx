import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, ConfirmDialog, IconContainer, Notice, PageHeader, Screen } from '@/components/ui';
import { Palette, Spacing } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useFinancas } from '@/contexts/financas-context';
import { mensagemDeErro } from '@/lib/erros';
import { excluirConta, sair } from '@/services/auth-service';
import {
  ativarLembretes, atualizarLembretes, desativarLembretes, lembretesAtivos, lembretesDisponiveis,
} from '@/services/lembretes-service';

export default function PerfilScreen() {
  const router = useRouter();
  const { usuario } = useAuth();
  const { contas } = useFinancas();
  const [lembretes, setLembretes] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    lembretesAtivos().then(setLembretes, () => undefined);
  }, []);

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

  const alternarLembretes = (ligar: boolean) =>
    executar(async () => {
      if (!ligar) {
        await desativarLembretes();
        return setLembretes(false);
      }
      if (!(await ativarLembretes())) {
        throw new Error('Permita as notificações do MeuBolso nas configurações do aparelho.');
      }
      setLembretes(true);
      await atualizarLembretes(contas);
    });

  return (
    <Screen header={<PageHeader title="Perfil" showBack />}>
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
        <View style={styles.opcao}>
          <AppIcon name="bell" color={Palette.marcaInk} />
          <View style={styles.flex}>
            <ThemedText>Lembretes de vencimento</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {lembretesDisponiveis ? 'Avisa às 9h, na véspera e no dia.' : 'Disponível no app para Android e iPhone.'}
            </ThemedText>
          </View>
          <Switch
            value={lembretes}
            onValueChange={alternarLembretes}
            disabled={!lembretesDisponiveis || ocupado}
            accessibilityLabel="Lembretes de vencimento"
            trackColor={{ true: Palette.marca, false: Palette.border }}
            thumbColor={Palette.white}
          />
        </View>
      </Card>

      {erro ? <Notice tone="error" message={erro} /> : null}
      <View style={styles.acoes}>
        <Button
          title="Sair"
          icon="logout"
          variant="outline"
          disabled={ocupado}
          onPress={() => executar(async () => {
            await desativarLembretes();
            await sair();
          })}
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
          void executar(async () => {
            await excluirConta();
            await desativarLembretes();
          }).then(() => setConfirmando(false));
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
