import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { Degrades, MaxContentWidth, MaxContentWidthAmpla, Palette, ScreenPadding, Spacing } from '@/constants/theme';
import { useTelaLarga } from '@/hooks/use-tela-larga';

type ScreenProps = {
  children: ReactNode;
  /** Conteúdo fixo acima da rolagem (ex.: PageHeader). */
  header?: ReactNode;
  /** Conteúdo sobreposto (ex.: FloatingActionButton). */
  overlay?: ReactNode;
  scroll?: boolean;
  /** Aproveita a tela larga; use em páginas com `Colunas`. */
  ampla?: boolean;
  /** Telas dentro das abas não precisam do inset inferior (a tab bar já trata). */
  edges?: Edge[];
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Estrutura base de toda tela: SafeArea + largura máxima + padding consistente. */
export function Screen({
  children,
  header,
  overlay,
  scroll = true,
  ampla = false,
  edges = ['top', 'left', 'right'],
  refreshing,
  onRefresh,
  contentStyle,
}: ScreenProps) {
  const larga = useTelaLarga();
  const largura = [ampla && styles.ampla, larga && styles.larga];

  return (
    <SafeAreaView edges={edges} style={styles.safeArea}>
      {header ? <View style={[styles.headerWrap, largura]}>{header}</View> : null}
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.content, largura, overlay && !larga ? styles.comBotao : null, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={Palette.marca} />
            ) : undefined
          }>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, styles.content, largura, contentStyle]}>{children}</View>
      )}
      {overlay}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Palette.background, ...Degrades.fundo },
  flex: { flex: 1 },
  headerWrap: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.two,
  },
  ampla: { maxWidth: MaxContentWidthAmpla },
  larga: { paddingHorizontal: Spacing.five, paddingTop: Spacing.four },
  /** O fim da lista não pode ficar embaixo do botão flutuante. */
  comBotao: { paddingBottom: 104 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
});
