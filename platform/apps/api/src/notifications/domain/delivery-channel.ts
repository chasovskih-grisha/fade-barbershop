// T-4431: другорядні канали доставки поверх SMS (T-080). SMS лишається
// базовим каналом; Viber і Telegram — лише коли чат прив'язаний до номера і
// клієнт дав окрему згоду саме на цей канал (T-4217/T-4400). Політика чиста:
// жодного запиту, жодного часу з системи — момент приходить аргументом.

export type DeliveryChannel = 'sms' | 'viber' | 'telegram';

/** Порядок падіння, коли клієнт не обрав іншого: SMS → Viber → Telegram. */
export const FALLBACK_ORDER: readonly DeliveryChannel[] = ['sms', 'viber', 'telegram'];

export interface ChannelPreference {
  /** Канал, який клієнт поставив першим; решта йде за FALLBACK_ORDER. */
  preferred: DeliveryChannel;
  /** Прив'язка чату до номера телефону. SMS прив'язки не потребує. */
  linked: Partial<Record<DeliveryChannel, boolean>>;
  /** Окрема згода на канал. Немає згоди — каналу немає. */
  consent: Partial<Record<DeliveryChannel, boolean>>;
}

/** Тихі години в часі студії: `from` включно, `to` — виключно. */
export interface QuietHours {
  from: number;
  to: number;
}

export type NoChannelReason = 'no-consent' | 'no-linked-channel';

export type DeliveryPlan =
  | { kind: 'send'; order: DeliveryChannel[] }
  | { kind: 'defer'; until: Date; order: DeliveryChannel[] }
  | { kind: 'none'; reason: NoChannelReason };

/** Канал придатний: згода є, а чат прив'язаний (SMS прив'язки не потребує). */
export function isChannelReady(preference: ChannelPreference, channel: DeliveryChannel): boolean {
  if (preference.consent[channel] !== true) return false;
  if (channel === 'sms') return true;
  return preference.linked[channel] === true;
}

/** Придатні канали: обраний клієнтом першим, далі — звичайний порядок падіння. */
export function deliveryOrder(preference: ChannelPreference): DeliveryChannel[] {
  const ready = FALLBACK_ORDER.filter((channel) => isChannelReady(preference, channel));
  const { preferred } = preference;
  return ready.includes(preferred)
    ? [preferred, ...ready.filter((channel) => channel !== preferred)]
    : [...ready];
}

/** Чи момент у тихих годинах; інтервал може переходити через північ. */
export function inQuietHours(now: Date, quiet: QuietHours): boolean {
  const hour = now.getHours();
  if (quiet.from === quiet.to) return false;
  return quiet.from < quiet.to
    ? hour >= quiet.from && hour < quiet.to
    : hour >= quiet.from || hour < quiet.to;
}

/** Наступний момент, коли тихі години закінчуються. */
export function quietHoursEnd(now: Date, quiet: QuietHours): Date {
  const until = new Date(now);
  until.setHours(quiet.from, 0, 0, 0);
  if (until.getTime() <= now.getTime()) until.setDate(until.getDate() + 1);
  return until;
}

/**
 * Що робити з повідомленням: надіслати за порядком, відкласти до кінця тихих
 * годин (термінові йдуть одразу) або не надсилати взагалі.
 */
export function planDelivery(input: {
  preference: ChannelPreference;
  now: Date;
  quietHours?: QuietHours | null;
  urgent?: boolean;
}): DeliveryPlan {
  const order = deliveryOrder(input.preference);
  if (order.length === 0) {
    const anyConsent = FALLBACK_ORDER.some(
      (channel) => input.preference.consent[channel] === true
    );
    return { kind: 'none', reason: anyConsent ? 'no-linked-channel' : 'no-consent' };
  }
  const quiet = input.quietHours;
  if (quiet && !input.urgent && inQuietHours(input.now, quiet)) {
    return { kind: 'defer', until: quietHoursEnd(input.now, quiet), order };
  }
  return { kind: 'send', order };
}
