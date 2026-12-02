// Фейки сховищ замовлень (ADR 0019): та сама семантика, що в Prisma-адаптера,
// включно з умовним списанням стоку — двоє покупців останньої одиниці (SHOP-020).
import { ShopCart } from '../domain/cart';
import { ShopOrder } from '../domain/order';
import type { ShopProduct } from '../domain/product';
import { ShopReservation } from '../domain/reservation';
import type { ShopProductRepository, ShopCartRepository, ShopOrderRepository, ShopReservationRepository } from '../domain/ports';
import { ShopStockUnavailableError } from './shop-errors';

export class InMemoryShopReservationRepository implements ShopReservationRepository {
  readonly rows = new Map<string, ShopReservation>();

  async save(reservation: ShopReservation): Promise<void> {
    this.rows.set(reservation.id, ShopReservation.restore(reservation.propsSnapshot));
  }

  async findById(id: string): Promise<ShopReservation | null> {
    return this.rows.get(id) ?? null;
  }

  async findActiveByClient(clientId: string): Promise<ShopReservation[]> {
    return [...this.rows.values()].filter(
      (row) => row.propsSnapshot.clientId === clientId && row.isActive()
    );
  }

  async findExpired(now: Date): Promise<ShopReservation[]> {
    return [...this.rows.values()].filter((row) => row.isExpiredAt(now));
  }
}

export class InMemoryShopCartRepository implements ShopCartRepository {
  readonly rows = new Map<string, ShopCart>();

  async save(cart: ShopCart): Promise<void> {
    this.rows.set(cart.clientId, ShopCart.restore(cart.propsSnapshot));
  }

  async findByClient(clientId: string): Promise<ShopCart | null> {
    return this.rows.get(clientId) ?? null;
  }

  async clear(clientId: string): Promise<void> {
    this.rows.set(clientId, ShopCart.empty(clientId));
  }
}

export class InMemoryShopOrderRepository implements ShopOrderRepository {
  readonly rows = new Map<string, ShopOrder>();

  constructor(private readonly products: ShopProductRepository) {}

  async place(
    order: ShopOrder,
    deductions: Array<{ variantId: string; locationId: string; quantity: number }>
  ): Promise<void> {
    const applied: Array<{ product: ShopProduct; variantId: string; locationId: string; quantity: number }> = [];
    try {
      for (const line of deductions) {
        const product = await this.products.findByVariantId(line.variantId);
        if (!product)
          throw new ShopStockUnavailableError({
            variantId: line.variantId,
            locationId: line.locationId,
            requested: line.quantity,
            available: 0,
          });
        const available = product.stockAt(line.variantId, line.locationId);
        if (available < line.quantity)
          throw new ShopStockUnavailableError({
            variantId: line.variantId,
            locationId: line.locationId,
            requested: line.quantity,
            available,
          });
        product.setStock(line.variantId, line.locationId, available - line.quantity);
        await this.products.save(product);
        applied.push({ product, variantId: line.variantId, locationId: line.locationId, quantity: line.quantity });
      }
    } catch (error) {
      for (const entry of applied)
        entry.product.setStock(entry.variantId, entry.locationId, entry.product.stockAt(entry.variantId, entry.locationId) + entry.quantity);
      for (const entry of applied) await this.products.save(entry.product);
      throw error;
    }
    this.rows.set(order.id, ShopOrder.restore(order.propsSnapshot));
  }

  async save(order: ShopOrder): Promise<void> {
    this.rows.set(order.id, ShopOrder.restore(order.propsSnapshot));
  }

  async cancel(order: ShopOrder): Promise<void> {
    for (const line of order.propsSnapshot.lines) {
      const product = await this.products.findByVariantId(line.variantId);
      if (!product) continue;
      product.setStock(line.variantId, line.locationId, product.stockAt(line.variantId, line.locationId) + line.quantity);
      await this.products.save(product);
    }
    this.rows.set(order.id, ShopOrder.restore(order.propsSnapshot));
  }

  async findById(id: string): Promise<ShopOrder | null> {
    return this.rows.get(id) ?? null;
  }

  async findByClient(clientId: string): Promise<ShopOrder[]> {
    return [...this.rows.values()].filter((row) => row.propsSnapshot.clientId === clientId);
  }
}
