import { ShopProduct, type ShopProductDetails } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';

export interface CreateShopProductInput extends ShopProductDetails {
  active?: boolean;
}

/** Створення товару в адмінці: варіанти й сток додаються окремими кроками. */
export class CreateShopProductHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(input: CreateShopProductInput): Promise<{ id: string }> {
    const product = ShopProduct.create(input);
    await this.products.save(product);
    return { id: product.id };
  }
}
