// Правила замовлення поза агрегатом (T-274): доставка, кількість і номер.
import { uuidv7 } from '@fade/domain-shared';
import { InvalidShopProductError, requiredText } from './product-rules';
import type { ShopDelivery } from './order-types';

export function normalizeDelivery(delivery: ShopDelivery): ShopDelivery {
  if (delivery.kind === 'pickup')
    return { kind: 'pickup', locationId: requiredText(delivery.locationId, 'Pickup location') };
  return {
    kind: 'nova_poshta',
    city: requiredText(delivery.city, 'Delivery city'),
    warehouse: requiredText(delivery.warehouse, 'Delivery warehouse'),
  };
}

export function positiveQuantity(quantity: number, field: string): number {
  if (!Number.isInteger(quantity) || quantity < 1)
    throw new InvalidShopProductError(`${field} must be a whole number of at least 1`);
  return quantity;
}

/** Номер для покупця: FADE-XXXXXXXX, унікальність тримає індекс `number`. */
export function orderNumber(): string {
  return `FADE-${uuidv7().replace(/-/g, '').slice(-8).toUpperCase()}`;
}
