// Спільні залежності й кроки резерву (T-271): конструктори — bundle-об'єкт,
// бо гейт проєкту тримає max-params ≤ 3.
import type { ShopClock, ShopOutbox, ShopProductRepository, ShopReservationRepository } from '../domain/ports';
import type { ShopReservation } from '../domain/reservation';
import { ShopReservationNotFoundError } from './shop-errors';

export interface ReservationDeps {
  products: ShopProductRepository;
  reservations: ShopReservationRepository;
  outbox: ShopOutbox;
  clock: ShopClock;
}

export type ReserveDeps = Omit<ReservationDeps, 'products'>;

/** Повертає списаний резервом сток у товар; відсутній товар не валить відкат. */
export async function releaseStock(
  products: ShopProductRepository,
  reservation: ShopReservation
): Promise<void> {
  const props = reservation.propsSnapshot;
  const product = await products.findByVariantId(props.variantId);
  if (!product) return;
  product.setStock(
    props.variantId,
    props.locationId,
    product.stockAt(props.variantId, props.locationId) + props.quantity
  );
  await products.save(product);
}

export async function loadReservation(
  reservations: ShopReservationRepository,
  reservationId: string
): Promise<ShopReservation> {
  const reservation = await reservations.findById(reservationId);
  if (!reservation) throw new ShopReservationNotFoundError(reservationId);
  return reservation;
}
