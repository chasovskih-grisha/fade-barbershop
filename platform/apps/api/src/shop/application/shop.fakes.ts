// Фейк сховища товарів (ADR 0019): юніт-тести хендлерів і e2e-харнеси
// працюють без Postgres, контракт той самий, що в Prisma-репозиторію.
import type { ShopProduct } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';

export class InMemoryShopProductRepository implements ShopProductRepository {
  readonly rows = new Map<string, ShopProduct>();

  async save(product: ShopProduct): Promise<void> {
    this.rows.set(product.id, product);
  }

  async findById(id: string): Promise<ShopProduct | null> {
    return this.rows.get(id) ?? null;
  }

  async findAll(): Promise<ShopProduct[]> {
    return [...this.rows.values()];
  }

  async findVisible(): Promise<ShopProduct[]> {
    return [...this.rows.values()].filter((product) => product.visibleInStore());
  }

  async findByBarcode(barcode: string): Promise<ShopProduct | null> {
    const value = barcode.trim();
    return (
      [...this.rows.values()].find((product) =>
        product.propsSnapshot.variants.some((variant) => variant.barcode?.value === value)
      ) ?? null
    );
  }

  async findByVariantId(variantId: string): Promise<ShopProduct | null> {
    return (
      [...this.rows.values()].find((product) =>
        product.propsSnapshot.variants.some((variant) => variant.id === variantId)
      ) ?? null
    );
  }
}
