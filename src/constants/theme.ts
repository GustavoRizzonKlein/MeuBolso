/**
 * Identidade visual do MeuBolso.
 *
 * Toda cor, raio, espaçamento, sombra e tipografia do app sai daqui.
 * Verde é a marca e as receitas; laranja, as despesas. O restante é neutro.
 * Os tons `ink` são para texto e ícone sobre fundos claros.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  background: '#F6F8F7',
  surface: '#FFFFFF',
  surfaceSecondary: '#F8FAF9',

  marcaLight: '#E1F2EB',
  marcaSoft: '#B5DECD',
  marca: '#12805C',
  marcaInk: '#0E6246',

  greenLight: '#DDF3E8',
  greenSoft: '#C7E9D8',
  greenPrimary: '#73C6A3',
  greenInk: '#2E7457',

  yellowLight: '#FFF4CC',
  yellowSoft: '#FBE7A6',
  yellowPrimary: '#EBC45E',
  yellowInk: '#806214',

  peachLight: '#FFE5D6',
  peachSoft: '#F8D0BD',
  peachPrimary: '#E99F82',
  peachInk: '#9A5236',

  purpleLight: '#EEE3FA',
  purpleSoft: '#DCC9F0',
  purplePrimary: '#A98AD4',
  purpleInk: '#674C96',

  pinkLight: '#FBE1E5',
  pinkSoft: '#F2C9D0',
  pinkPrimary: '#D99AAA',
  pinkInk: '#9A4A5F',

  textPrimary: '#1C2B26',
  textSecondary: '#52635C',
  textMuted: '#6F7F78',

  border: '#DCE4E0',
  borderSoft: '#EAEFED',

  success: '#12805C',
  warning: '#EBC45E',
  error: '#E89A9A',
  errorLight: '#FCE8E8',
  errorInk: '#A84343',
  info: '#12805C',

  /** Marcas dos gráficos (par validado para daltonismo e contraste). */
  receita: '#12805C',
  despesa: '#DE7638',
  trilha: '#E9EEEB',

  white: '#FFFFFF',
  overlay: 'rgba(20, 34, 28, 0.4)',
} as const;

/** Tokens semânticos consumidos pelos componentes (via `useTheme`). */
const lightTheme = {
  text: Palette.textPrimary,
  textSecondary: Palette.textSecondary,
  textMuted: Palette.textMuted,
  background: Palette.background,
  surface: Palette.surface,
  surfaceSecondary: Palette.surfaceSecondary,
  border: Palette.border,
  borderSoft: Palette.borderSoft,
  primary: Palette.marca,
  primarySoft: Palette.marcaSoft,
  primaryLight: Palette.marcaLight,
  primaryInk: Palette.marcaInk,
  onPrimary: Palette.white,
  danger: Palette.errorInk,
  dangerLight: Palette.errorLight,
  overlay: Palette.overlay,
} as const;

export const Colors = {
  light: lightTheme,
  dark: lightTheme,
} as const;

export type ThemeColor = keyof typeof lightTheme;

/**
 * Tons pastel reutilizáveis para ícones, badges e indicadores.
 * `light` = fundo, `soft` = borda/seleção, `primary` = destaque, `ink` = texto.
 */
export type Tone = 'marca' | 'green' | 'yellow' | 'peach' | 'purple' | 'pink' | 'neutral' | 'danger';

export const Tones: Record<Tone, { light: string; soft: string; primary: string; ink: string }> = {
  marca: { light: Palette.marcaLight, soft: Palette.marcaSoft, primary: Palette.marca, ink: Palette.marcaInk },
  green: { light: Palette.greenLight, soft: Palette.greenSoft, primary: Palette.greenPrimary, ink: Palette.greenInk },
  yellow: { light: Palette.yellowLight, soft: Palette.yellowSoft, primary: Palette.yellowPrimary, ink: Palette.yellowInk },
  peach: { light: Palette.peachLight, soft: Palette.peachSoft, primary: Palette.peachPrimary, ink: Palette.peachInk },
  purple: { light: Palette.purpleLight, soft: Palette.purpleSoft, primary: Palette.purplePrimary, ink: Palette.purpleInk },
  pink: { light: Palette.pinkLight, soft: Palette.pinkSoft, primary: Palette.pinkPrimary, ink: Palette.pinkInk },
  neutral: { light: '#F1F5F9', soft: Palette.border, primary: Palette.textMuted, ink: Palette.textSecondary },
  danger: { light: Palette.errorLight, soft: '#F5C6C6', primary: Palette.error, ink: Palette.errorInk },
};

export const Radius = {
  small: 10,
  medium: 14,
  large: 20,
  xlarge: 28,
  pill: 999,
} as const;

export const Shadows = {
  card: {
    boxShadow: '0px 4px 14px rgba(28, 43, 38, 0.05)',
    elevation: 1,
  },
  floating: {
    boxShadow: '0px 8px 24px rgba(28, 43, 38, 0.12)',
    elevation: 4,
  },
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Margem lateral padrão das telas. */
export const ScreenPadding = 20;

/** Altura mínima de qualquer área tocável (acessibilidade). */
export const MinTouchSize = 44;

export const MaxContentWidth = 640;
