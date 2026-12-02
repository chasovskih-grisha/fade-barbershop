/** Статуси замовлення (SHOP-023): оплата, пакування, відправка/самовивіз. */
export type ShopOrderStatus =
  | 'new'
  | 'paid'
  | 'packing'
  | 'shipped'
  | 'ready_pickup'
  | 'completed'
  | 'cancelled'
  | 'refunded';

/** Доставка: самовивіз із локації або НП (місто + відділення), SHOP-021. */
export type ShopDelivery =
  | { kind: 'pickup'; locationId: string }
  | { kind: 'nova_poshta'; city: string; warehouse: string };

export interface ShopOrderLineProps {
  variantId: string;
  locationId: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface ShopOrderProps {
  id: string;
  number: string;
  clientId: string;
  status: ShopOrderStatus;
  delivery: ShopDelivery;
  lines: ShopOrderLineProps[];
  /** Копійки; самовивіз безкоштовний, НП рахує адмінка (SHOP-021). */
  deliveryCost: number;
  total: number;
  trackNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}
