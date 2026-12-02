// T-4431: одна точка доставки клієнту за його каналами. Політика каналів
// (domain/delivery-channel) вирішує порядок і тихі години, падіння між
// каналами — send-with-fallback. Невдача всіх каналів прокидається нагору:
// викликач ретраїть подію, як і з SMS (at-least-once).

import {
  planDelivery,
  type ChannelPreference,
  type DeliveryChannel,
  type NoChannelReason,
  type QuietHours,
} from '../domain/delivery-channel';
import {
  sendWithFallback,
  type DeliveryAttempt,
  type SenderMap,
} from './send-with-fallback';

/** Стан каналів клієнта: вибір, прив'язки чатів і згоди; тихі години — студії. */
export interface ClientDeliveryStanding {
  preference: ChannelPreference;
  quietHours?: QuietHours | null;
}

export interface DeliveryStandingReader {
  findStanding(phone: string): Promise<ClientDeliveryStanding | null>;
}

export type DeliveryOutcome =
  | { status: 'sent'; channel: DeliveryChannel; attempts: DeliveryAttempt[] }
  | { status: 'deferred'; until: Date }
  | { status: 'skipped'; reason: NoChannelReason | 'no-standing' };

export class DeliverClientMessage {
  constructor(
    private readonly standing: DeliveryStandingReader,
    private readonly senders: SenderMap,
    private readonly now: () => Date = () => new Date()
  ) {}

  async deliver(input: {
    phone: string;
    text: string;
    urgent?: boolean;
  }): Promise<DeliveryOutcome> {
    const standing = await this.standing.findStanding(input.phone);
    if (!standing) return { status: 'skipped', reason: 'no-standing' };

    const plan = planDelivery({
      preference: standing.preference,
      quietHours: standing.quietHours ?? null,
      urgent: input.urgent === true,
      now: this.now(),
    });
    if (plan.kind === 'none') return { status: 'skipped', reason: plan.reason };
    if (plan.kind === 'defer') return { status: 'deferred', until: plan.until };

    const result = await sendWithFallback({
      order: plan.order,
      message: { to: input.phone, text: input.text },
      senders: this.senders,
    });
    return { status: 'sent', channel: result.delivered, attempts: result.attempts };
  }
}
