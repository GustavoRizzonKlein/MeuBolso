import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { mesCurto, nomeDoMes } from '@/lib/datas';
import { formatarCurto, formatarReais } from '@/lib/dinheiro';

export type PontoMensal = { mes: string; receitas: number; despesas: number };

const ALTURA = 160;

/** Topo do eixo em um número redondo (1, 2, 5 x 10^n), com quatro intervalos. */
function topoDoEixo(maximo: number): number {
  const passo = Math.max(maximo / 4, 100);
  const base = 10 ** Math.floor(Math.log10(passo));
  const multiplo = [1, 2, 5, 10].find((opcao) => opcao * base >= passo) ?? 10;
  return multiplo * base * 4;
}

/** Colunas de receitas e despesas por mês. Tocar (ou passar o mouse) mostra os valores. */
export function Evolucao({ pontos }: { pontos: PontoMensal[] }) {
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [tabela, setTabela] = useState(false);
  const topo = topoDoEixo(Math.max(...pontos.flatMap((ponto) => [ponto.receitas, ponto.despesas]), 0));
  const foco = pontos.find((ponto) => ponto.mes === escolhido) ?? pontos[pontos.length - 1];
  const altura = (valor: number) => (valor > 0 ? Math.max((valor / topo) * ALTURA, 2) : 0);

  return (
    <View style={styles.bloco}>
      <View style={styles.detalhe} accessibilityLiveRegion="polite">
        <ThemedText type="smallBold">{nomeDoMes(foco.mes)}</ThemedText>
        <View style={styles.legenda}>
          <Legenda cor={Palette.receita} texto={`Receitas ${formatarReais(foco.receitas)}`} />
          <Legenda cor={Palette.despesa} texto={`Despesas ${formatarReais(foco.despesas)}`} />
        </View>
      </View>

      {tabela ? (
        <View>
          <Linha celulas={['Mês', 'Receitas', 'Despesas', 'Sobra']} titulo />
          {pontos.map((ponto) => (
            <Linha
              key={ponto.mes}
              celulas={[
                `${mesCurto(ponto.mes)}/${ponto.mes.slice(2, 4)}`,
                formatarCurto(ponto.receitas), formatarCurto(ponto.despesas), formatarCurto(ponto.receitas - ponto.despesas),
              ]}
            />
          ))}
        </View>
      ) : (
        <View style={styles.grafico}>
          <View style={styles.eixo}>
            {[4, 3, 2, 1, 0].map((nivel) => (
              <ThemedText key={nivel} type="caption" themeColor="textMuted" style={[styles.marca, { bottom: (nivel / 4) * ALTURA - 8 }]}>
                {formatarCurto((topo * nivel) / 4)}
              </ThemedText>
            ))}
          </View>
          <View style={styles.flex}>
            <View style={styles.area}>
              {[0, 1, 2, 3, 4].map((nivel) => (
                <View key={nivel} style={[styles.grade, { bottom: (nivel / 4) * ALTURA }]} />
              ))}
              {pontos.map((ponto) => (
                <Pressable
                  key={ponto.mes}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ponto.mes === foco.mes }}
                  accessibilityLabel={`${nomeDoMes(ponto.mes)}: receitas ${formatarReais(ponto.receitas)}, despesas ${formatarReais(ponto.despesas)}`}
                  onPress={() => setEscolhido(ponto.mes)}
                  onHoverIn={() => setEscolhido(ponto.mes)}
                  style={[styles.faixa, ponto.mes === foco.mes && styles.faixaAtiva]}>
                  <View style={[styles.coluna, { height: altura(ponto.receitas), backgroundColor: Palette.receita }]} />
                  <View style={[styles.coluna, { height: altura(ponto.despesas), backgroundColor: Palette.despesa }]} />
                </Pressable>
              ))}
            </View>
            <View style={styles.meses}>
              {pontos.map((ponto) => (
                <ThemedText key={ponto.mes} type="caption" themeColor={ponto.mes === foco.mes ? 'text' : 'textMuted'} style={styles.mes}>
                  {mesCurto(ponto.mes)}
                </ThemedText>
              ))}
            </View>
          </View>
        </View>
      )}
      <Button title={tabela ? 'Ver gráfico' : 'Ver tabela'} variant="ghost" size="small" onPress={() => setTabela((valor) => !valor)} />
    </View>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <View style={styles.item}>
      <View style={[styles.amostra, { backgroundColor: cor }]} />
      <ThemedText type="small" themeColor="textSecondary">{texto}</ThemedText>
    </View>
  );
}

function Linha({ celulas, titulo = false }: { celulas: string[]; titulo?: boolean }) {
  return (
    <View style={styles.linha}>
      {celulas.map((texto, indice) => (
        <ThemedText key={indice} type={titulo ? 'caption' : 'small'} themeColor={titulo ? 'textSecondary' : 'text'} style={[styles.celula, indice > 0 && styles.numero]}>
          {texto}
        </ThemedText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bloco: { gap: Spacing.three },
  flex: { flex: 1 },
  detalhe: { gap: Spacing.one },
  legenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.three, rowGap: Spacing.half },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  amostra: { width: 10, height: 10, borderRadius: 3 },
  grafico: { flexDirection: 'row', gap: Spacing.two, paddingTop: Spacing.two },
  eixo: { width: 44, height: ALTURA },
  marca: { position: 'absolute', right: 0 },
  area: { height: ALTURA, flexDirection: 'row' },
  grade: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: Palette.borderSoft },
  faixa: { flex: 1, height: ALTURA, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 2, borderTopLeftRadius: Radius.small, borderTopRightRadius: Radius.small },
  faixaAtiva: { backgroundColor: 'rgba(28, 43, 38, 0.05)' },
  coluna: { width: '28%', maxWidth: 20, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  meses: { flexDirection: 'row', paddingTop: Spacing.one },
  mes: { flex: 1, textAlign: 'center' },
  linha: { flexDirection: 'row', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Palette.borderSoft },
  celula: { flex: 1 },
  numero: { textAlign: 'right', fontVariant: ['tabular-nums'] },
});
