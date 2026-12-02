import type { ShopProductRepository } from '../domain/ports';
import { loadShopProduct } from './load-product';

export interface SetShopStockInput {
  productId: string;
  variantId: string;
  locationId: string;
  quantity: number;
}

/** Залишок варіанта по локації: адмінка переписує число, нуль валідний. */
export class SetShopStockHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(input: SetShopStockInput): Promise<{ quantity: number }> {
    const product = await loadShopProduct(this.products, input.productId);
    product.setStock(input.variantId, input.locationId, input.quantity);
    await this.products.save(product);
    return { quantity: product.stockAt(input.variantId, input.locationId) };
  }
}
