import { Image, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

export function BrandLogo() {
  return (
    <View style={styles.wrap}>
      <Image source={require('@/assets/images/splash-icon.png')} style={styles.mark} accessibilityIgnoresInvertColors />
      <ThemedText type="heading">MeuBolso</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.two },
  mark: { width: 72, height: 72 },
});
