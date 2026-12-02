// Політика комунікацій клієнта (T-5205): канал, тема, тихі години й тижневий
// ліміт. Рішення ухвалює домен, а не відправник: нагадування транзакційні й
// обходять тихі години та ліміт, маркетингові теми — ні.

export type NotificationTopic = 'reminder' | 'review' | 'promotion' | 'winback' | 'loyalty';
export type NotificationChannel = 'sms' | 'email' | 'push' | 'in_app';

export interface QuietHours {
  /** Хвилина доби, коли тиша починається (0–1439). */
  readonly startMinute: number;
  /** Хвилина доби, коли тиша закінчується (0–1439). */
  readonly endMinute: number;
}

export interface ClientPreferencePolicy {
  readonly channels: readonly NotificationChannel[];
  readonly topics: readonly NotificationTopic[];
  readonly quietHours: QuietHours | null;
  readonly weeklyCap: number;
  readonly optedOut: boolean;
}

export type DeliveryDecision =
  | { readonly kind: 'send' }
  | { readonly kind: 'block'; readonly reason: 'opted_out' | 'channel_off' | 'topic_off' }
  | { readonly kind: 'defer'; readonly reason: 'quiet_hours' | 'weekly_cap'; readonly until: Date };

export interface DecideDeliveryInput {
  readonly policy: ClientPreferencePolicy;
  readonly topic: NotificationTopic;
  readonly channel: NotificationChannel;
  readonly at: Date;
  readonly sentThisWeek: number;
}

const TRANSACTIONAL_TOPICS: readonly NotificationTopic[] = ['reminder'];

export function isTransactional(topic: NotificationTopic): boolean {
  return TRANSACTIONAL_TOPICS.includes(topic);
}

function minuteOfDay(at: Date): number {
  return at.getUTCHours() * 60 + at.getUTCMinutes();
}

function inQuietHours(quiet: QuietHours, at: Date): boolean {
  const minute = minuteOfDay(at);
  return quiet.startMinute <= quiet.endMinute
    ? minute >= quiet.startMinute && minute < quiet.endMinute
    : minute >= quiet.startMinute || minute < quiet.endMinute;
}

function quietHoursEnd(quiet: QuietHours, at: Date): Date {
  const end = new Date(at);
  end.setUTCHours(Math.floor(quiet.endMinute / 60), quiet.endMinute % 60, 0, 0);
  if (end.getTime() <= at.getTime()) end.setUTCDate(end.getUTCDate() + 1);
  return end;
}

/** Наступний понеділок 00:00 UTC — момент, коли тижневий ліміт скидається. */
function nextWeekStart(at: Date): Date {
  const start = new Date(at);
  const daysUntilMonday = (8 - start.getUTCDay()) % 7 || 7;
  start.setUTCDate(start.getUTCDate() + daysUntilMonday);
  start.setUTCHours(0, 0, 0, 0);
  return start;
}

export function decideDelivery(input: DecideDeliveryInput): DeliveryDecision {
  const { policy, topic, channel, at, sentThisWeek } = input;
  if (policy.optedOut) return { kind: 'block', reason: 'opted_out' };
  if (!policy.channels.includes(channel)) return { kind: 'block', reason: 'channel_off' };
  if (!policy.topics.includes(topic)) return { kind: 'block', reason: 'topic_off' };
  if (isTransactional(topic)) return { kind: 'send' };
  if (policy.quietHours && inQuietHours(policy.quietHours, at))
    return { kind: 'defer', reason: 'quiet_hours', until: quietHoursEnd(policy.quietHours, at) };
  if (sentThisWeek >= policy.weeklyCap)
    return { kind: 'defer', reason: 'weekly_cap', until: nextWeekStart(at) };
  return { kind: 'send' };
}
