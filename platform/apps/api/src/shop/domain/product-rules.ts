// Інваріанти товару магазину (T-270 · SHOP-002/003). Окремий файл, щоб
// агрегат читався як поведінка, а не як набір перевірок.

/** Порушення інваріанта товару магазину; контролер віддає його як 400. */
export class InvalidShopProductError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidShopProductError';
  }
}

export function requiredText(value: string, field: string): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length === 0) throw new InvalidShopProductError(`${field} is required`);
  return text;
}

/** Ціна — ціле число копійок ≥ 0: копійки замість float, як у решті грошей. */
export function assertShopPrice(price: number): number {
  if (!Number.isInteger(price) || price < 0)
    throw new InvalidShopProductError('Price must be integer kopecks >= 0');
  return price;
}

/** Нуль — валідний залишок («Немає в наявності»), від'ємний — ні. */
export function assertStockQuantity(quantity: number): number {
  if (!Number.isInteger(quantity) || quantity < 0)
    throw new InvalidShopProductError('Stock quantity must be integer >= 0');
  return quantity;
}

/**
 * Фото живе в публічному медіа-бакеті (SHOP-003): абсолютний http(s) URL без
 * query та credentials — підписаний URL віддав би секрет у розмітку.
 */
export function assertShopPhotoUrl(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new InvalidShopProductError('Photo must be an absolute public URL on the media CDN');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')
    throw new InvalidShopProductError('Photo must be an absolute public URL on the media CDN');
  if (parsed.search || parsed.hash || parsed.username || parsed.password)
    throw new InvalidShopProductError('Photo URL must be public: no query, signature or credentials');
  return url;
}
