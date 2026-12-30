import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { BrandLogo, IconContainer } from '@/components/ui';
import type { IconKey } from '@/components/app-icon';
import { Degrades, Palette, Radius, ScreenPadding, Shadows, Spacing, type Tone } from '@/constants/theme';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** Mostra a marca (login) ou um ícone ilustrativo (recuperação, nova senha). */
  showLogo?: boolean;
  icon?: IconKey;
  iconTone?: Tone;
  children: ReactNode;
  footer?: ReactNode;
};

/** Estrutura visual das telas de autenticação, com o formulário em um painel sobre o fundo iluminado. */
export function AuthLayout({ title, subtitle, showLogo = false, icon = 'lock', iconTone = 'marca', children, footer }: AuthLayoutProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(420)} style={styles.inner}>
          <View style={styles.header}>
            {showLogo ? <BrandLogo /> : <IconContainer icon={icon} tone={iconTone} size="xlarge" shape="circle" />}
            <View style={styles.titles}>
              <ThemedText type="display" style={styles.center} accessibilityRole="header">{title}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.center}>{subtitle}</ThemedText>
            </View>
          </View>
          <View style={styles.form}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Palette.background, ...Degrades.fundo },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: ScreenPadding, paddingVertical: Spacing.five },
  inner: { width: '100%', maxWidth: 440, alignSelf: 'center', gap: Spacing.five },
  header: { alignItems: 'center', gap: Spacing.four },
  titles: { gap: Spacing.two, alignItems: 'center' },
  center: { textAlign: 'center' },
  form: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.xlarge,
    borderWidth: 1,
    borderColor: Palette.borderSoft,
    backgroundColor: Palette.surface,
    ...Shadows.card,
  },
  footer: { alignItems: 'center', gap: Spacing.two },
});
