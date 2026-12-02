// Перевірка переваг клієнта перед відправкою (T-5205): відправник не довіряє
// клієнту й не обходить політику. Скільки повідомлень уже пішло за тиждень —
// окремий порт, щоб домен не знав про журнал чи БД.

import {
  decideDelivery,
  type ClientPreferencePolicy,
  type DeliveryDecision,
  type NotificationChannel,
  type NotificationTopic,
} from '../domain/preference-policy';

export interface PreferencePolicyStore {
  get(clientId: string): Promise<ClientPreferencePolicy>;
}

export interface WeeklyDeliveryCounter {
  count(clientId: string, at: Date): Promise<number>;
}

export interface CheckPreferencesInput {
  readonly clientId: string;
  readonly topic: NotificationTopic;
  readonly channel: NotificationChannel;
  readonly at: Date;
}

export interface CheckPreferencesDeps {
  readonly policies: PreferencePolicyStore;
  readonly counter: WeeklyDeliveryCounter;
}

export class CheckPreferences {
  constructor(private readonly deps: CheckPreferencesDeps) {}

  async execute(input: CheckPreferencesInput): Promise<DeliveryDecision> {
    const policy = await this.deps.policies.get(input.clientId);
    const sentThisWeek = policy.optedOut
      ? 0
      : await this.deps.counter.count(input.clientId, input.at);
    return decideDelivery({
      policy,
      topic: input.topic,
      channel: input.channel,
      at: input.at,
      sentThisWeek,
    });
  }
}
