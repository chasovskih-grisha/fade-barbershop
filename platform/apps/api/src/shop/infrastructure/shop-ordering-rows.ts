// Мапінг рядків Prisma → агрегати замовлень (T-271/T-274), той самий поділ,
// що в `shop-product-row.ts`: репозиторій лишається запитами.
import { Prisma } from '@prisma/client';
import { ShopCart } from '../domain/cart';
import { ShopOrder, type ShopDelivery } from '../domain/order';
import { ShopReservation, type ShopReservationStatus } from '../domain/reservation';

export type ShopReservationRow = Prisma.ShopReservationGetPayload<Record<string, never>>;

export function toShopReservation(row: ShopReservationRow): ShopReservation {
  return ShopReservation.restore({
    id: row.id,
    clientId: row.clientId,
    variantId: row.variantId,
    locationId: row.locationId,
    quantity: row.quantity,
    status: row.status as ShopReservationStatus,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    closedAt: row.closedAt,
  });
}

export const SHOP_CART_INCLUDE = { lines: { orderBy: { createdAt: 'asc' } } } satisfies Prisma.ShopCartInclude;

export type ShopCartRow = Prisma.ShopCartGetPayload<{ include: typeof SHOP_CART_INCLUDE }>;

export function toShopCart(row: ShopCartRow): ShopCart {
  return ShopCart.restore({
    clientId: row.clientId,
    lines: row.lines.map((line) => ({
      variantId: line.variantId,
      locationId: line.locationId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      name: line.name,
      sku: line.sku,
    })),
  });
}

export const SHOP_ORDER_INCLUDE = { lines: true } satisfies Prisma.ShopOrderInclude;

export type ShopOrderRow = Prisma.ShopOrderGetPayload<{ include: typeof SHOP_ORDER_INCLUDE }>;

export function toShopOrder(row: ShopOrderRow): ShopOrder {
  return ShopOrder.restore({
    id: row.id,
    number: row.number,
    clientId: row.clientId,
    status: row.status as ShopOrder['status'],
    delivery: deliveryOf(row),
    lines: row.lines.map((line) => ({
      variantId: line.variantId,
      locationId: line.locationId,
      name: line.name,
      sku: line.sku,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    })),
    deliveryCost: row.deliveryCost,
    total: row.total,
    trackNumber: row.trackNumber,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

function deliveryOf(row: ShopOrderRow): ShopDelivery {
  if (row.deliveryKind === 'pickup') return { kind: 'pickup', locationId: row.locationId ?? '' };
  return {
    kind: 'nova_poshta',
    city: row.city ?? '',
    warehouse: row.warehouse ?? '',
  };
}
