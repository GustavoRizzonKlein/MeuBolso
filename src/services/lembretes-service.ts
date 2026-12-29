import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { faturasAPagar } from '@/lib/cartao';
import { hoje, mesDe, paraDate, somarDias } from '@/lib/datas';
import { formatarReais } from '@/lib/dinheiro';
import { listarFaturas, listarPendentes } from '@/services/financas-service';
import type { Conta } from '@/types/financas';

/**
 * Lembretes agendados no próprio aparelho, sem servidor. Cada vencimento avisa
 * na véspera e no dia. São refeitos sempre que os dados mudam.
 */
const CHAVE = 'meubolso.lembretes';
const CANAL = 'lembretes';
const HORA = 9;
const DIAS = 30;
/** O iOS aceita no máximo 64 notificações agendadas por app. */
const MAXIMO = 60;

export const lembretesDisponiveis = Platform.OS !== 'web';

if (lembretesDisponiveis) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
    }),
  });
}

export const lembretesAtivos = async () => lembretesDisponiveis && (await AsyncStorage.getItem(CHAVE)) === 'sim';

/** Pede a permissão do sistema. Devolve `false` se ela for negada. */
export async function ativarLembretes(): Promise<boolean> {
  if (Platform.OS === 'android') {
    // No Android 13+, o pedido de permissão só aparece depois que existe um canal.
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Vencimentos',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  if (granted) await AsyncStorage.setItem(CHAVE, 'sim');
  return granted;
}

export async function desativarLembretes() {
  if (!lembretesDisponiveis) return;
  await AsyncStorage.removeItem(CHAVE);
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function atualizarLembretes(contas: Conta[]) {
  if (!(await lembretesAtivos())) return;
  const limite = somarDias(hoje(), DIAS);
  const [pendentes, faturas] = await Promise.all([listarPendentes(limite), listarFaturas(mesDe(limite))]);

  const vencimentos = [
    ...pendentes
      .filter((item) => item.tipo === 'despesa')
      .map((item) => ({ id: item.id, nome: item.descricao, valor: item.valor_centavos, data: item.data })),
    ...faturasAPagar(faturas, contas, limite).map((item) => ({
      id: `${item.cartao.id}-${item.mes}`, nome: `Fatura ${item.cartao.nome}`, valor: item.restante, data: item.vencimento,
    })),
  ];
  const agora = Date.now();
  const avisos = vencimentos
    .flatMap((item) => [
      { ...item, id: `${item.id}-vespera`, quando: 'amanhã', em: paraDate(somarDias(item.data, -1), HORA) },
      { ...item, id: `${item.id}-dia`, quando: 'hoje', em: paraDate(item.data, HORA) },
    ])
    .filter((aviso) => aviso.em.getTime() > agora)
    .sort((a, b) => a.em.getTime() - b.em.getTime())
    .slice(0, MAXIMO);

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const aviso of avisos) {
    // Identificador fixo: reagendar substitui, em vez de duplicar.
    await Notifications.scheduleNotificationAsync({
      identifier: aviso.id,
      content: { title: `${aviso.nome} vence ${aviso.quando}`, body: formatarReais(aviso.valor) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: aviso.em, channelId: CANAL },
    });
  }
}
