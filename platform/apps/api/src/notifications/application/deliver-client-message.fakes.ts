// Спільні фікстури для DeliverClientMessage (T-4431): номер, момент,
// читач стану каналів і відправники, що рахують доставки.

import type { ChannelPreference } from '../domain/delivery-channel';
import type { ChannelSender } from './send-with-fallback';
import type { ClientDeliveryStanding, DeliveryStandingReader } from './deliver-client-message';

export const TEST_PHONE = '+380671112233';
export const TEST_NOON = new Date('2026-11-30T12:00:00');

export const standingReader = (
  standing: ClientDeliveryStanding | null
): DeliveryStandingReader => ({ findStanding: async () => standing });

export const recordingSender = (
  behaviour: 'ok' | 'fail'
): ChannelSender & { sent: number } => {
  const sender = {
    sent: 0,
    send: async () => {
      if (behaviour === 'fail') throw new Error('provider rejected');
      sender.sent += 1;
    },
  };
  return sender;
};

export const MESSENGER_FIRST: ChannelPreference = {
  preferred: 'viber',
  linked: { viber: true, telegram: true },
  consent: { sms: true, viber: true, telegram: true },
};

export const QUIET_NIGHT = { preference: MESSENGER_FIRST, quietHours: { from: 22, to: 8 } };
