import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, IconesDeCategoria, iconeValido } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import {
  BottomSheet, Button, Card, ConfirmDialog, ErrorState, FloatingActionButton, IconContainer, Input, LoadingState, Notice,
  PageHeader, Screen, SegmentedControl,
} from '@/components/ui';
import { MinTouchSize, Palette, Radius, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import { useAcao } from '@/hooks/use-acao';
import { useTelaLarga } from '@/hooks/use-tela-larga';
import { excluirCategoria, salvarCategoria } from '@/services/financas-service';
import type { Categoria, TipoCategoria } from '@/types/financas';

const TIPOS: { value: TipoCategoria; label: string }[] = [
  { value: 'despesa', label: 'Despesas' },
  { value: 'receita', label: 'Receitas' },
];

export default function CategoriasScreen() {
  const larga = useTelaLarga();
  const { categorias, versao, erro, recarregar } = useFinancas();
  const [tipo, setTipo] = useState<TipoCategoria>('despesa');
  const [aberta, setAberta] = useState<Categoria | 'nova' | null>(null);

  return (
    <Screen
      header={<PageHeader title="Categorias" showBack={!larga} backFallback="/perfil" botao={{ title: 'Nova categoria', onPress: () => setAberta('nova') }} />}
      overlay={<FloatingActionButton accessibilityLabel="Nova categoria" onPress={() => setAberta('nova')} />}>
      <SegmentedControl options={TIPOS} value={tipo} onChange={setTipo} />
      {erro ? <ErrorState message={erro} onRetry={recarregar} /> : versao === null ? <LoadingState /> : (
        <Card>
          {categorias.filter((categoria) => categoria.tipo === tipo).map((categoria) => (
            <Pressable key={categoria.id} accessibilityRole="button" onPress={() => setAberta(categoria)} style={styles.linha}>
              <IconContainer icon={iconeValido(categoria.icone)} tone={tipo === 'receita' ? 'marca' : 'peach'} />
              <ThemedText type="subtitle" style={styles.flex}>{categoria.nome}</ThemedText>
              <AppIcon name="chevronRight" color={Palette.textMuted} />
            </Pressable>
          ))}
        </Card>
      )}
      {aberta ? <CategoriaForm tipo={tipo} categoria={aberta === 'nova' ? undefined : aberta} onClose={() => setAberta(null)} /> : null}
    </Screen>
  );
}

function CategoriaForm({ tipo, categoria, onClose }: { tipo: TipoCategoria; categoria?: Categoria; onClose: () => void }) {
  const { executar, enviando, erro, setErro } = useAcao();
  const [nome, setNome] = useState(categoria?.nome ?? '');
  const [icone, setIcone] = useState<string>(categoria?.icone ?? 'tag');
  const [confirmando, setConfirmando] = useState(false);

  function salvar() {
    if (!nome.trim()) return setErro('Dê um nome para a categoria.');
    return executar(() => salvarCategoria({ nome: nome.trim(), tipo, icone }, categoria?.id), onClose);
  }

  return (
    <BottomSheet
      visible
      title={categoria ? 'Editar categoria' : `Nova categoria de ${tipo}`}
      onClose={onClose}
      footer={
        <>
          {erro ? <Notice tone="error" message={erro} /> : null}
          <Button title="Salvar" onPress={salvar} loading={enviando} />
          {categoria ? <Button title="Excluir" variant="ghost" icon="trash" onPress={() => setConfirmando(true)} /> : null}
        </>
      }>
      <Input label="Nome" value={nome} onChangeText={setNome} maxLength={40} placeholder="Ex.: Presentes" />
      <ThemedText type="smallBold">Ícone</ThemedText>
      <View style={styles.icones}>
        {IconesDeCategoria.map((opcao, indice) => (
          <Pressable
            key={opcao}
            accessibilityRole="button"
            accessibilityLabel={`Ícone ${indice + 1}`}
            accessibilityState={{ selected: icone === opcao }}
            onPress={() => setIcone(opcao)}
            style={[styles.icone, icone === opcao && styles.escolhido]}>
            <AppIcon name={opcao} color={icone === opcao ? Palette.marcaInk : Palette.textSecondary} />
          </Pressable>
        ))}
      </View>
      <ConfirmDialog
        visible={confirmando}
        title="Excluir categoria?"
        message="Os lançamentos dela ficam sem categoria, e o limite de orçamento dela é removido."
        confirmLabel="Excluir"
        loading={enviando}
        onCancel={() => setConfirmando(false)}
        onConfirm={() => {
          if (!categoria) return;
          void executar(() => excluirCategoria(categoria.id), onClose).then(() => setConfirmando(false));
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 60 },
  flex: { flex: 1 },
  icones: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  icone: {
    width: MinTouchSize, height: MinTouchSize, borderRadius: Radius.small, borderWidth: 1, borderColor: Palette.border,
    alignItems: 'center', justifyContent: 'center',
  },
  escolhido: { borderColor: Palette.marca, backgroundColor: Palette.marcaLight },
});
