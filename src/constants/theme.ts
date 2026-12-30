/**
 * Identidade visual do MeuBolso: noite roxa, com luz violeta e rosa.
 *
 * Toda cor, raio, espaçamento, sombra e tipografia do app sai daqui.
 * Violeta é a marca e as receitas; rosa, as despesas. O restante é neutro arroxeado.
 * Os tons `ink` são claros: servem para texto e ícone sobre os fundos escuros.
 */

import type { ViewStyle } from 'react-native';

import '@/global.css';

export const Palette = {
  background: '#110E1F',
  /** Menu e barra de abas: entre o fundo e os cards. */
  barra: '#171329',
  surface: '#1D1932',
  surfaceSecondary: '#272242',

  marcaLight: '#2F2657',
  marcaSoft: '#574A94',
  marca: '#7C6BFF',
  marcaInk: '#CDBDFF',

  greenLight: '#17403A',
  greenSoft: '#24655A',
  greenPrimary: '#2FA98C',
  greenInk: '#7BE0C3',

  yellowLight: '#40351C',
  yellowSoft: '#6A5526',
  yellowPrimary: '#D9A93A',
  yellowInk: '#F5D27A',

  peachLight: '#46263F',
  peachSoft: '#743A60',
  peachPrimary: '#E8579A',
  peachInk: '#FFA9CF',

  purpleLight: '#3A2560',
  purpleSoft: '#61409A',
  purplePrimary: '#A463E8',
  purpleInk: '#D9B8FF',

  pinkLight: '#4A2032',
  pinkSoft: '#7C3450',
  pinkPrimary: '#E5647F',
  pinkInk: '#FF9DA6',

  textPrimary: '#F4F1FF',
  textSecondary: '#BDB5DB',
  textMuted: '#978EBA',

  border: '#443C6C',
  borderSoft: '#2C2649',

  error: '#F0625A',
  errorLight: '#521F22',
  errorSoft: '#8A3532',
  errorInk: '#FF9A8C',

  /** Marcas dos gráficos (par validado para daltonismo e contraste sobre `surface`). */
  receita: '#7C6BFF',
  despesa: '#E8579A',
  trilha: '#342D55',

  white: '#FFFFFF',
  /** Vidro: blocos translúcidos por cima de um degradê. */
  vidro: 'rgba(17, 14, 31, 0.28)',
  vidroBorda: 'rgba(255, 255, 255, 0.16)',
  realce: 'rgba(205, 189, 255, 0.1)',
  overlay: 'rgba(6, 4, 16, 0.7)',
} as const;

/** O React Native ainda não tipa `backgroundImage`, mas no navegador ele é CSS comum. */
const degrade = (css: string) => ({ backgroundImage: css }) as ViewStyle;

/** Texto branco passa de 4,5:1 em qualquer ponto de `marca`, `destaque` e `cartoes`. */
export const Degrades = {
  marca: degrade('linear-gradient(120deg, #5538D6, #8A35CF)'),
  destaque: degrade(
    'radial-gradient(90% 140% at 100% 0%, rgba(190, 62, 160, 0.85), rgba(190, 62, 160, 0) 60%), linear-gradient(120deg, #4B34C9, #7A35D2)',
  ),
  cartoes: [
    degrade('radial-gradient(80% 120% at 20% 0%, #9A35B8, rgba(154, 53, 184, 0) 70%), linear-gradient(130deg, #6A2FB8, #4334B8)'),
    degrade('linear-gradient(130deg, #5A38DA, #B03A9E)'),
    degrade('radial-gradient(90% 130% at 90% 0%, #5B4BE0, rgba(91, 75, 224, 0) 70%), linear-gradient(130deg, #2B2A78, #5A2FA8)'),
  ],
  fundo: degrade(
    'radial-gradient(900px 520px at 85% -120px, rgba(122, 53, 210, 0.34), rgba(122, 53, 210, 0)), radial-gradient(700px 480px at -10% 105%, rgba(75, 52, 201, 0.22), rgba(75, 52, 201, 0))',
  ),
} as const;

/** Tokens semânticos consumidos pelos componentes (via `useTheme`). */
const temaEscuro = {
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

export const Colors = { dark: temaEscuro } as const;

export type ThemeColor = keyof typeof temaEscuro;

/**
 * Tons reutilizáveis para ícones, badges e indicadores.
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
  neutral: { light: Palette.surfaceSecondary, soft: Palette.border, primary: Palette.textMuted, ink: Palette.textSecondary },
  danger: { light: Palette.errorLight, soft: Palette.errorSoft, primary: Palette.error, ink: Palette.errorInk },
};

export const Radius = {
  small: 10,
  medium: 14,
  large: 20,
  xlarge: 28,
  pill: 999,
} as const;

export const Shadows = {
  card: { boxShadow: 'inset 0px 1px 0px rgba(255, 255, 255, 0.04), 0px 10px 28px rgba(5, 3, 15, 0.28)' },
  /** Brilho violeta de quem está em cima de tudo: botão principal e botão flutuante. */
  brilho: { boxShadow: 'inset 0px 1px 0px rgba(255, 255, 255, 0.2), 0px 8px 22px rgba(108, 60, 220, 0.38)' },
  destaque: { boxShadow: 'inset 0px 1px 0px rgba(255, 255, 255, 0.22), 0px 18px 44px rgba(90, 45, 200, 0.34)' },
} as const;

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

/** Largura do conteúdo: listas e formulários / páginas com colunas. */
export const MaxContentWidth = 720;
export const MaxContentWidthAmpla = 1120;
