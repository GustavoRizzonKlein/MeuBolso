import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';

export type AppIconName = ComponentProps<typeof SymbolView>['name'];

/**
 * Catálogo único de ícones (SF Symbols no iOS, Material Symbols no Android/web).
 * Use sempre `AppIcon name="..."` com uma destas chaves para manter o traço consistente.
 */
export const Icons = {
  home: { ios: 'house', android: 'home', web: 'home' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  profile: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  book: { ios: 'book.closed', android: 'menu_book', web: 'menu_book' },
  mail: { ios: 'envelope', android: 'mail', web: 'mail' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  eye: { ios: 'eye', android: 'visibility', web: 'visibility' },
  eyeOff: { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'filter_list', web: 'filter_list' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' },
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  trash: { ios: 'trash', android: 'delete', web: 'delete' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  bell: { ios: 'bell', android: 'notifications', web: 'notifications' },
  help: { ios: 'questionmark.circle', android: 'help', web: 'help' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' },
  shield: { ios: 'lock.shield', android: 'shield_lock', web: 'shield_lock' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  more: { ios: 'ellipsis.circle', android: 'more_horiz', web: 'more_horiz' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  key: { ios: 'key', android: 'key', web: 'key' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' },
  wallet: { ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' },
  bank: { ios: 'building.columns', android: 'account_balance', web: 'account_balance' },
  card: { ios: 'creditcard', android: 'credit_card', web: 'credit_card' },
  list: { ios: 'list.bullet', android: 'receipt_long', web: 'receipt_long' },
  target: { ios: 'target', android: 'flag', web: 'flag' },
  repeat: { ios: 'repeat', android: 'autorenew', web: 'autorenew' },
  transfer: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' },
  up: { ios: 'arrow.up', android: 'arrow_upward', web: 'arrow_upward' },
  down: { ios: 'arrow.down', android: 'arrow_downward', web: 'arrow_downward' },
  tag: { ios: 'tag', android: 'sell', web: 'sell' },
  cart: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  food: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  bolt: { ios: 'bolt', android: 'bolt', web: 'bolt' },
  car: { ios: 'car', android: 'directions_car', web: 'directions_car' },
  health: { ios: 'cross.case', android: 'medical_services', web: 'medical_services' },
  school: { ios: 'graduationcap', android: 'school', web: 'school' },
  fun: { ios: 'gamecontroller', android: 'sports_esports', web: 'sports_esports' },
  bag: { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' },
  play: { ios: 'play.rectangle', android: 'smart_display', web: 'smart_display' },
  work: { ios: 'briefcase', android: 'work', web: 'work' },
  savings: { ios: 'banknote', android: 'savings', web: 'savings' },
  gift: { ios: 'gift', android: 'redeem', web: 'redeem' },
  pet: { ios: 'pawprint', android: 'pets', web: 'pets' },
  travel: { ios: 'airplane', android: 'flight', web: 'flight' },
} as const satisfies Record<string, AppIconName>;

export type IconKey = keyof typeof Icons;

type AppIconProps = {
  name: IconKey;
  color: string;
  size?: number;
};

export function AppIcon({ name, color, size = 20 }: AppIconProps) {
  return <SymbolView name={Icons[name]} tintColor={color} size={size} />;
}

/** Ícones oferecidos ao criar uma categoria. */
export const IconesDeCategoria = [
  'tag', 'cart', 'food', 'home', 'bolt', 'car', 'health', 'school', 'fun', 'bag',
  'play', 'gift', 'pet', 'travel', 'work', 'savings',
] as const satisfies readonly IconKey[];

/** O ícone vem do banco como texto; qualquer valor desconhecido vira etiqueta. */
export function iconeValido(nome: string | null | undefined): IconKey {
  return nome && nome in Icons ? (nome as IconKey) : 'tag';
}
