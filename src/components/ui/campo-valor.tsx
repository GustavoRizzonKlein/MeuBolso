import { Input } from '@/components/ui/input';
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
