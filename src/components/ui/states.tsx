import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { AppIcon, type IconKey } from '@/components/app-icon';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconContainer } from '@/components/ui/icon-container';
import { Palette, Radius, Spacing, Tones, type Tone } from '@/constants/theme';

/** Skeleton discreto para listas e cards em carregamento. */
export function LoadingState({ rows = 3, label = 'Carregando...' }: { rows?: number; label?: string }) {
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} style={styles.skeletonList}>
      {Array.from({ length: rows }, (_, index) => (
        <Animated.View key={index} style={[styles.skeletonCard, pulse]}>
          <View style={styles.skeletonCircle} />
          <View style={styles.skeletonLines}>
            <View style={[styles.skeletonLine, { width: '62%' }]} />
            <View style={[styles.skeletonLine, { width: '38%' }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

/** Carregamento de tela inteira (ex.: sessão sendo restaurada). */
export function FullScreenLoading({ label = 'Carregando seu espaço...' }: { label?: string }) {
  return (
    <View style={styles.fullScreen} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={Palette.marca} />
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
    </View>
  );
}

type EmptyStateProps = {
  icon?: IconKey;
  tone?: Tone;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  badge?: string;
};

export function EmptyState({ icon = 'book', tone = 'marca', title, description, actionLabel, onAction, badge }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <IconContainer icon={icon} tone={tone} size="large" shape="circle" />
      {badge ? (
        <View style={[styles.inlineBadge, { backgroundColor: Tones.purple.light }]}>
          <AppIcon name="sparkles" color={Tones.purple.ink} size={12} />
          <ThemedText type="caption" style={{ color: Tones.purple.ink, fontWeight: '600' }}>{badge}</ThemedText>
        </View>
      ) : null}
      <ThemedText type="heading" style={styles.centerText}>{title}</ThemedText>
      {description ? (
        <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>{description}</ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="secondary" fullWidth={false} style={styles.emptyAction} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  title = 'Algo não saiu como esperado',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.empty} accessibilityLiveRegion="polite">
      <IconContainer icon="alert" tone="danger" size="large" shape="circle" />
      <ThemedText type="heading" style={styles.centerText}>{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.centerText}>{message}</ThemedText>
      {onRetry ? (
        <Button title="Tentar novamente" onPress={onRetry} variant="outline" fullWidth={false} style={styles.emptyAction} />
      ) : null}
    </View>
  );
}

type NoticeProps = {
  tone: 'success' | 'error' | 'info';
  message: string;
};

/** Feedback inline discreto (sucesso, erro, informação). */
export function Notice({ tone, message }: NoticeProps) {
  const config = {
    success: { colors: Tones.green, icon: 'checkCircle' as const },
    error: { colors: Tones.danger, icon: 'alert' as const },
    info: { colors: Tones.marca, icon: 'info' as const },
  }[tone];

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.notice, { backgroundColor: config.colors.light }]}>
      <AppIcon name={config.icon} color={config.colors.ink} size={18} />
      <ThemedText type="small" style={[styles.noticeText, { color: config.colors.ink }]}>{message}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonList: { gap: Spacing.two },
  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.large,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderSoft,
  },
  skeletonCircle: { width: 44, height: 44, borderRadius: Radius.pill, backgroundColor: Palette.trilha },
  skeletonLines: { flex: 1, gap: Spacing.two },
  skeletonLine: { height: 12, borderRadius: Radius.pill, backgroundColor: Palette.trilha },
  fullScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, backgroundColor: Palette.background },
  empty: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.five,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderSoft,
  },
  inlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two + 2,
    minHeight: 24,
    borderRadius: Radius.pill,
    marginTop: Spacing.one,
  },
  centerText: { textAlign: 'center' },
  emptyAction: { marginTop: Spacing.two },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.medium,
  },
  noticeText: { flex: 1, fontWeight: '500' },
});
