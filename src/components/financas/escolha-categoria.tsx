import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon, iconeValido, type IconKey } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { useFinancas } from '@/contexts/financas-context';
import type { TipoCategoria } from '@/types/financas';

const VISIVEIS = 7;

type Props = { tipo: TipoCategoria; valor: string | null; onChange: (id: string | null) => void };

/** Categorias em um toque, com as mais usadas primeiro. */
export function EscolhaCategoria({ tipo, valor, onChange }: Props) {
  const { categorias, habitos } = useFinancas();
  const [todas, setTodas] = useState(false);

  const usos = new Map<string, number>();
  for (const { categoria_id: id } of habitos) if (id) usos.set(id, (usos.get(id) ?? 0) + 1);
  // A ordenação é estável: sem uso, vale a ordem alfabética que vem do banco.
  const opcoes = categorias
    .filter((opcao) => opcao.tipo === tipo)
    .sort((a, b) => (usos.get(b.id) ?? 0) - (usos.get(a.id) ?? 0));

  // Só esconde se sobrar mais de uma: "Mais" no lugar de uma única opção não ajuda.
  const esconde = !todas && opcoes.length > VISIVEIS + 1;
  const visiveis = esconde ? opcoes.filter((opcao, indice) => indice < VISIVEIS || opcao.id === valor) : opcoes;

  return (
    <View style={styles.bloco}>
      <ThemedText type="smallBold">Categoria</ThemedText>
      <View style={styles.grade}>
        {visiveis.map((opcao) => (
          <Opcao
            key={opcao.id}
            nome={opcao.nome}
            icone={iconeValido(opcao.icone)}
            escolhida={opcao.id === valor}
            onPress={() => onChange(opcao.id === valor ? null : opcao.id)}
          />
        ))}
        {esconde ? <Opcao nome="Mais" icone="more" onPress={() => setTodas(true)} /> : null}
      </View>
    </View>
  );
}

type OpcaoProps = { nome: string; icone: IconKey; escolhida?: boolean; onPress: () => void };

function Opcao({ nome, icone, escolhida = false, onPress }: OpcaoProps) {
  const cor = escolhida ? Palette.marcaInk : Palette.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nome}
      accessibilityState={{ selected: escolhida }}
      onPress={onPress}
      style={({ pressed }) => [styles.opcao, escolhida && styles.escolhida, pressed && styles.pressionada]}>
      <AppIcon name={icone} color={cor} size={22} />
      <ThemedText type="caption" numberOfLines={2} style={[styles.nome, { color: cor }]}>{nome}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bloco: { gap: Spacing.two },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  opcao: {
    width: '25%',
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingHorizontal: 2,
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  escolhida: { borderColor: Palette.marca, backgroundColor: Palette.marcaLight },
  pressionada: { opacity: 0.7 },
  nome: { textAlign: 'center' },
});
