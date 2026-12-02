// T-4431: доставка з падінням на наступний канал. Перший канал, що відповів
// успіхом, закриває спробу; кожна невдача лишається в журналі спроб, щоб
// оператор бачив, чому повідомлення пішло не тим шляхом.

import type { DeliveryChannel } from '../domain/delivery-channel';

export interface ChannelMessage {
  /** Номер телефону клієнта; чат ботам знаходить прив'язка за цим номером. */
  to: string;
  text: string;
}

export interface ChannelSender {
  send(message: ChannelMessage): Promise<void>;
}

export type SenderMap = Partial<Record<DeliveryChannel, ChannelSender>>;

export interface DeliveryAttempt {
  channel: DeliveryChannel;
  ok: boolean;
  error?: string;
}

export class DeliveryFailedError extends Error {
  readonly attempts: DeliveryAttempt[];

  constructor(attempts: DeliveryAttempt[]) {
    super(
      `no channel delivered: ${attempts.map((attempt) => `${attempt.channel}${attempt.ok ? '' : ' failed'}`).join(', ')}`
    );
    this.name = 'DeliveryFailedError';
    this.attempts = attempts;
  }
}

const reasonOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * Надсилає за порядком, доки якийсь канал не підтвердить доставку. Канал без
 * налаштованого відправника — це невдача, а не тихе пропускання: порядок
 * приходить із політики, тож пропущений канал має бути видно.
 */
export async function sendWithFallback(input: {
  order: readonly DeliveryChannel[];
  message: ChannelMessage;
  senders: SenderMap;
}): Promise<{ delivered: DeliveryChannel; attempts: DeliveryAttempt[] }> {
  const attempts: DeliveryAttempt[] = [];
  for (const channel of input.order) {
    const sender = input.senders[channel];
    if (!sender) {
      attempts.push({ channel, ok: false, error: 'sender is not configured' });
      continue;
    }
    try {
      await sender.send(input.message);
      attempts.push({ channel, ok: true });
      return { delivered: channel, attempts };
    } catch (error) {
      attempts.push({ channel, ok: false, error: reasonOf(error) });
    }
  }
  throw new DeliveryFailedError(attempts);
}
