/* eslint-disable max-params -- 1 signature whose 5-param contract is fixed by existing call sites (worst: an existing definition, limit 3); API redesign tracked in T-2500f */
// SMS-адаптер пропозицій черги (T-4453): домен вирішує, кому запропонувати,
// а канал лише доставляє текст. Використовує наявні сендери
// (SendWaitlistOfferSms зі своїм sendExpired), тож окремих шаблонів не плодимо.
// Тепер також відправляє push-повіщення клієнтам, що мають зареєстровані пристрої.

import { Inject, Injectable, Optional } from '@nestjs/common';
import type { WaitlistOfferNotifier } from '../../scheduling/application/waitlist-offer.use-case';
import { SendWaitlistOfferSms } from './send-sms.use-case';
import type { DevicePushTokens, PushSender } from './push-ports';
import type { NotificationJournal } from './notification-journal-ports';
import { DEVICE_PUSH_TOKENS, NOTIFICATION_JOURNAL, PUSH_SENDER } from '../notifications.tokens';

/** Порт довідника телефонів клієнта (реалізація — CRM/identity). */
export interface WaitlistClientPhones {
  findPhone(clientId: string): Promise<string | null>;
}

const PUSH_TITLE = 'Ваше місце у черзі';
const PUSH_BODY_OFFER =
  "Для вас з'явився свободний слот! Будь ласка, підтвердіть у течение 10 хвилин.";
const PUSH_BODY_EXPIRED =
  'Ваша пропозиція у черзі прострочилася. Нова пропозиція буде надіслана першому в черзі.';

/** SMS-адаптер пропозицій черги з поддержкою push. */
@Injectable()
export class SmsWaitlistOfferNotifier implements WaitlistOfferNotifier {
  constructor(
    private readonly sms: SendWaitlistOfferSms,
    private readonly phones: WaitlistClientPhones,
    @Optional() @Inject(PUSH_SENDER) private readonly pushSender?: PushSender,
    @Optional() @Inject(DEVICE_PUSH_TOKENS) private readonly deviceTokens?: DevicePushTokens,
    @Optional() @Inject(NOTIFICATION_JOURNAL) private readonly journal?: NotificationJournal
  ) {}

  /** Push доступний лише коли всі залежності каналу налаштовані. */
  private pushEnabled(): boolean {
    return (
      this.deviceTokens !== undefined && this.pushSender !== undefined && this.journal !== undefined
    );
  }

  async sendOffer(input: {
    entryId: string;
    clientId: string;
    slot: any; // FreedSlot
    expiresAt: Date;
  }): Promise<void> {
    // Send SMS
    const phone = await this.phones.findPhone(input.clientId);
    if (phone) {
      await this.sms.send(phone, {
        start: input.slot.date ? `${input.slot.date}T${input.slot.start}:00` : '',
        expiresAt: input.expiresAt,
      });
    }

    if (!this.pushEnabled()) return;

    // Send push notification
    const tokens = (await this.deviceTokens?.findTokensByUserId(input.clientId)) ?? [];
    if (tokens.length > 0) {
      await this.pushSender?.send(
        tokens.map((token) => ({
          token,
          title: PUSH_TITLE,
          body: PUSH_BODY_OFFER,
        }))
      );

      await this.journal?.markSent({
        eventId: input.entryId,
        type: 'scheduling.waitlist.entry_created',
        channel: 'push',
        recipient: `${tokens.length} пристроїв`,
        subject: PUSH_TITLE,
      });
    }
  }

  async sendExpired(input: { entryId: string; clientId: string }): Promise<void> {
    // Send SMS
    const phone = await this.phones.findPhone(input.clientId);
    if (phone) {
      await this.sms.sendExpired(phone);
    }

    if (!this.pushEnabled()) return;

    // Send push notification
    const tokens = (await this.deviceTokens?.findTokensByUserId(input.clientId)) ?? [];
    if (tokens.length > 0) {
      await this.pushSender?.send(
        tokens.map((token) => ({
          token,
          title: PUSH_TITLE,
          body: PUSH_BODY_EXPIRED,
        }))
      );

      await this.journal?.markSent({
        eventId: input.entryId,
        type: 'scheduling.waitlist.entry_created',
        channel: 'push',
        recipient: `${tokens.length} пристроїв`,
        subject: PUSH_TITLE,
      });
    }
  }
}
