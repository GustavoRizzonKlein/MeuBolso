import type { Href } from 'expo-router';

import type { IconKey } from '@/components/app-icon';

type Destino = { rota: string; href: Href; titulo: string; icone: IconKey };

/** Páginas principais: abas na tela pequena, menu lateral na tela larga. */
export const PRINCIPAIS: Destino[] = [
  { rota: 'inicio', href: '/inicio', titulo: 'Início', icone: 'home' },
  { rota: 'lancamentos', href: '/lancamentos', titulo: 'Extrato', icone: 'list' },
  { rota: 'planejamento', href: '/planejamento', titulo: 'Planejar', icone: 'target' },
  { rota: 'relatorios', href: '/relatorios', titulo: 'Relatórios', icone: 'chart' },
  { rota: 'contas', href: '/contas', titulo: 'Contas', icone: 'wallet' },
];

/** Na tela pequena, estas ficam dentro do perfil. */
export const SECUNDARIAS: Destino[] = [
  { rota: 'categorias', href: '/categorias', titulo: 'Categorias', icone: 'tag' },
  { rota: 'perfil', href: '/perfil', titulo: 'Perfil', icone: 'profile' },
];
