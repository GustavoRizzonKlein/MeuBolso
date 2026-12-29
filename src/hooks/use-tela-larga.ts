import { useWindowDimensions } from 'react-native';

/** Computador ou tablet deitado: menu lateral, colunas e diálogos centralizados. */
export function useTelaLarga() {
  return useWindowDimensions().width >= 900;
}
