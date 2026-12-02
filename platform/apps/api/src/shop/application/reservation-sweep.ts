// Прибирання прострочених резервів (T-271, SHOP-011): кожен повертає сток і
// фіксує `ShopReservationExpired`. Викликається воркером і адмін-роутом.
import { reservationExpired } from '../domain/shop-events';
import { releaseStock, type ReservationDeps } from './reservation-support';

export class ShopReservationSweep {
  constructor(private readonly deps: ReservationDeps) {}

  async handle(): Promise<{ expired: number }> {
    const { products, reservations, outbox, clock } = this.deps;
    const now = clock.now();
    const due = await reservations.findExpired(now);
    for (const reservation of due) {
      reservation.expire(now);
      await releaseStock(products, reservation);
      await reservations.save(reservation);
      await outbox.append([reservationExpired(reservation)]);
    }
    return { expired: due.length };
  }
}
