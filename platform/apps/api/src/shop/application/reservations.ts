// Резерв «до каси» (T-271): створення зі списанням стоку, самовикуп на касі,
// скасування клієнтом. Прибирання прострочених — у reservation-sweep.ts.
import type { ShopReservationRepository } from '../domain/ports';
import type { ShopReservationProps } from '../domain/reservation';
import { ShopReservation } from '../domain/reservation';
import { reservationCancelled, reservationCreated, reservationPickedUp } from '../domain/shop-events';
import { loadReservation, releaseStock, type ReservationDeps, type ReserveDeps } from './reservation-support';
import { ShopProductNotFoundError, ShopReservationNotFoundError, ShopStockUnavailableError } from './shop-errors';

export interface CreateShopReservationInput {
  clientId: string;
  variantId: string;
  locationId: string;
  quantity: number;
  /** Вікно резерву в годинах: 48 за замовчуванням, адмінка може змінити (SHOP-010). */
  hours?: number;
}

export class CreateShopReservationHandler {
  constructor(private readonly deps: ReservationDeps) {}

  async handle(input: CreateShopReservationInput): Promise<{ reservationId: string; expiresAt: Date }> {
    const { products, reservations, outbox, clock } = this.deps;
    const product = await products.findByVariantId(input.variantId);
    if (!product) throw new ShopProductNotFoundError(input.variantId);
    const available = product.stockAt(input.variantId, input.locationId);
    if (available < input.quantity)
      throw new ShopStockUnavailableError({
        variantId: input.variantId,
        locationId: input.locationId,
        requested: input.quantity,
        available,
      });
    const reservation = ShopReservation.create({ ...input, now: clock.now() });
    product.setStock(input.variantId, input.locationId, available - input.quantity);
    await products.save(product);
    await reservations.save(reservation);
    await outbox.append([reservationCreated(reservation)]);
    return { reservationId: reservation.id, expiresAt: reservation.expiresAt };
  }
}

export class CancelShopReservationHandler {
  constructor(private readonly deps: ReservationDeps) {}

  /** `clientId` передає HTTP-поверхня: чужий резерв відповідає 404, не 403. */
  async handle(reservationId: string, clientId?: string): Promise<void> {
    const { products, reservations, outbox, clock } = this.deps;
    const reservation = await loadReservation(reservations, reservationId);
    if (clientId && reservation.propsSnapshot.clientId !== clientId)
      throw new ShopReservationNotFoundError(reservationId);
    reservation.cancel(clock.now());
    await releaseStock(products, reservation);
    await reservations.save(reservation);
    await outbox.append([reservationCancelled(reservation)]);
  }
}

export class PickUpShopReservationHandler {
  constructor(private readonly deps: ReserveDeps) {}

  /** «Видано» на касі: сток не повертається — товар продано. */
  async handle(reservationId: string): Promise<void> {
    const { reservations, outbox, clock } = this.deps;
    const reservation = await loadReservation(reservations, reservationId);
    reservation.pickUp(clock.now());
    await reservations.save(reservation);
    await outbox.append([reservationPickedUp(reservation)]);
  }
}

/** Активні резерви клієнта — «Мої замовлення» (SHOP-ACC-03). */
export class ListShopReservationsHandler {
  constructor(private readonly reservations: ShopReservationRepository) {}

  async handle(clientId: string): Promise<ShopReservationProps[]> {
    const rows = await this.reservations.findActiveByClient(clientId);
    return rows.map((row) => row.propsSnapshot);
  }
}
