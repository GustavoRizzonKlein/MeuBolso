import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Input } from '@/components/ui/input';
import { Palette, Radius, Spacing } from '@/constants/theme';
import { formatarNumero, lerCentavos } from '@/lib/dinheiro';

type Props = {
  label: string;
  centavos: number;
  onChange: (centavos: number) => void;
  error?: string | null;
  helperText?: string;
  required?: boolean;
  /** Aceita valor negativo (ex.: conta no cheque especial). */
  permiteNegativo?: boolean;
};

/** Campo de dinheiro: os dígitos entram pela direita, como em app de banco. */
export function CampoValor({ centavos, onChange, permiteNegativo = false, ...props }: Props) {
  return (
    <Input
      {...props}
      value={`R$ ${formatarNumero(centavos)}`}
      onChangeText={(texto) => onChange(lerCentavos(texto, permiteNegativo))}
      keyboardType={permiteNegativo ? 'numbers-and-punctuation' : 'number-pad'}
    />
  );
}

type DestaqueProps = Pick<Props, 'label' | 'centavos' | 'onChange'> & { autoFocus?: boolean; onSubmit?: () => void };

/** O valor em tamanho grande, para quando ele é a informação principal do formulário. */
export function CampoValorDestaque({ label, centavos, onChange, autoFocus, onSubmit }: DestaqueProps) {
  return (
    <View style={styles.destaque}>
      <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
      <TextInput
        value={`R$ ${formatarNumero(centavos)}`}
        onChangeText={(texto) => onChange(lerCentavos(texto))}
        onSubmitEditing={onSubmit}
        keyboardType="number-pad"
        autoFocus={autoFocus}
        accessibilityLabel={label}
        style={[styles.numero, centavos === 0 && styles.vazio]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  destaque: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  numero: {
    width: '100%',
    textAlign: 'center',
    fontSize: 36,
    fontWeight: '700',
    color: Palette.textPrimary,
    paddingVertical: Spacing.one,
    borderRadius: Radius.medium,
    fontVariant: ['tabular-nums'],
    // Contorno de foco no navegador.
    outlineColor: Palette.marca,
    outlineOffset: 0,
  },
  vazio: { color: Palette.textMuted },
});
