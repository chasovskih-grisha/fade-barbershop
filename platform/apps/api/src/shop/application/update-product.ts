import type { ShopProductDetails } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';
import { loadShopProduct } from './load-product';

export interface UpdateShopProductInput extends ShopProductDetails {
  id: string;
}

/** Правка опису товару: назва, опис, бренд, категорія. */
export class UpdateShopProductHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(input: UpdateShopProductInput): Promise<void> {
    const { id, ...changes } = input;
    const product = await loadShopProduct(this.products, id);
    product.updateDetails(changes);
    await this.products.save(product);
  }
}
