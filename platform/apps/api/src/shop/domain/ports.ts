import type { ShopBundle } from './bundle';
import type { ShopProduct } from './product';
import type { ShopCart } from './cart';
import type { ShopOrder } from './order';
import type { ShopReservation } from './reservation';
import type { ShopEvent } from './shop-events';

/**
 * Сховище товарів магазину (T-270). Вітрина читає `findVisible` — репозиторій
 * фільтрує вимкнені товари на рівні запиту, тож вони зникають одразу (SHOP-002).
 */
export interface ShopProductRepository {
  save(product: ShopProduct): Promise<void>;
  findById(id: string): Promise<ShopProduct | null>;
  findAll(): Promise<ShopProduct[]>;
  findVisible(): Promise<ShopProduct[]>;
  /** Резерв і кошик знають лише `variantId` — товар шукаємо за варіантом. */
  findByVariantId(variantId: string): Promise<ShopProduct | null>;
  /** POS сканує штрих-код і має знайти варіант без знання товару (T-3402). */
  findByBarcode(barcode: string): Promise<ShopProduct | null>;
}

/** Бандли магазину (T-3402): комплекти й набори для візиту. */
export interface ShopBundleRepository {
  save(bundle: ShopBundle): Promise<void>;
  findById(id: string): Promise<ShopBundle | null>;
  findAll(): Promise<ShopBundle[]>;
}

/** Резерв «до каси» (T-271). */
export interface ShopReservationRepository {
  save(reservation: ShopReservation): Promise<void>;
  findById(id: string): Promise<ShopReservation | null>;
  findActiveByClient(clientId: string): Promise<ShopReservation[]>;
  /** Активні резерви, чий термін минув — для прибирання (SHOP-011). */
  findExpired(now: Date): Promise<ShopReservation[]>;
}

/** Кошик (T-274): один на клієнта. */
export interface ShopCartRepository {
  save(cart: ShopCart): Promise<void>;
  findByClient(clientId: string): Promise<ShopCart | null>;
  clear(clientId: string): Promise<void>;
}

/**
 * Замовлення (T-274). `place` списує сток умовно — двоє покупців останньої
 * одиниці не можуть обидва виграти (SHOP-020), тому перевірка живе в сховищі.
 */
export interface ShopOrderRepository {
  place(
    order: ShopOrder,
    deductions: Array<{ variantId: string; locationId: string; quantity: number }>
  ): Promise<void>;
  save(order: ShopOrder): Promise<void>;
  cancel(order: ShopOrder): Promise<void>;
  findById(id: string): Promise<ShopOrder | null>;
  findByClient(clientId: string): Promise<ShopOrder[]>;
}

/** Outbox подій магазину (SHOP-013, ADR 0009/0016). */
export interface ShopOutbox {
  append(events: ShopEvent[]): Promise<void>;
}

export interface ShopClock {
  now(): Date;
}
