// Подвійні тестові залежності замовлень (ADR 0019): outbox збирає події, а
// годинник тест рухає вручну — 48-годинний резерв перевіряється без сну.
import type { ShopClock, ShopOutbox } from '../domain/ports';
import type { ShopEvent } from '../domain/shop-events';

export class RecordingShopOutbox implements ShopOutbox {
  readonly events: ShopEvent[] = [];

  async append(events: ShopEvent[]): Promise<void> {
    this.events.push(...events);
  }

  types(): string[] {
    return this.events.map((event) => event.type);
  }
}

/** Годинник, який тест рухає вручну: 48-годинний резерв перевіряється без сну. */
export class FixedShopClock implements ShopClock {
  constructor(private current: Date = new Date('2026-11-29T10:00:00.000Z')) {}

  now(): Date {
    return new Date(this.current);
  }

  advanceHours(hours: number): void {
    this.current = new Date(this.current.getTime() + hours * 3_600_000);
  }
}
