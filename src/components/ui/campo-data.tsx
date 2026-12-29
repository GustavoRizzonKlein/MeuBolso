import { useState } from 'react';

import { Input } from '@/components/ui/input';
import { formatarData, lerData, mascararData } from '@/lib/datas';

type Props = {
  label: string;
  /** `AAAA-MM-DD`, ou nulo quando vazio ou inválido. */
  valor: string | null;
  onChange: (valor: string | null) => void;
  error?: string | null;
  helperText?: string;
  required?: boolean;
};

export function CampoData({ valor, onChange, ...props }: Props) {
  const [texto, setTexto] = useState(valor ? formatarData(valor) : '');
  return (
    <Input
      {...props}
      icon="calendar"
      value={texto}
      placeholder="DD/MM/AAAA"
      keyboardType="number-pad"
      maxLength={10}
      onChangeText={(novo) => {
        const mascarado = mascararData(novo);
        setTexto(mascarado);
        onChange(lerData(mascarado));
      }}
    />
  );
}
