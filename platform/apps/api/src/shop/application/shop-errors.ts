/** Товар не знайдено — фільтр віддає 404. */
export class ShopProductNotFoundError extends Error {
  constructor(id: string) {
    super(`Shop product ${id} not found`);
    this.name = 'ShopProductNotFound';
  }
}

/** Порожній файл фото з multipart-запиту. */
export class ShopPhotoMissingError extends Error {
  constructor() {
    super('Photo file is required');
    this.name = 'ShopPhotoMissing';
  }
}

/** Немає вільного стоку на локації — «Out of stock», покупка не йде (SHOP-020). */
export class ShopStockUnavailableError extends Error {
  constructor(stock: { variantId: string; locationId: string; requested: number; available: number }) {
    super(`Only ${stock.available} of ${stock.requested} left for ${stock.variantId} at ${stock.locationId}`);
    this.name = 'ShopStockUnavailable';
  }
}

/** Резерв не знайдено або він чужий — 404, без розкриття чужих резервів. */
export class ShopReservationNotFoundError extends Error {
  constructor(id: string) {
    super(`Shop reservation ${id} not found`);
    this.name = 'ShopReservationNotFound';
  }
}

/** Замовлення не знайдено або воно чуже. */
export class ShopOrderNotFoundError extends Error {
  constructor(id: string) {
    super(`Shop order ${id} not found`);
    this.name = 'ShopOrderNotFound';
  }
}

/** Порожній кошик не оформлюється — інакше з'явиться замовлення на 0 ₴. */
export class ShopCartEmptyError extends Error {
  constructor() {
    super('Cart is empty');
    this.name = 'ShopCartEmpty';
  }
}
