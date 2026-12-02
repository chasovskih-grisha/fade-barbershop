import type { ShopProductRepository } from '../domain/ports';
import { loadShopProduct } from './load-product';

/** Вимкнений товар зникає з вітрини негайно — так само, як вимкнена послуга. */
export class SetShopProductActiveHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(id: string, active: boolean): Promise<void> {
    const product = await loadShopProduct(this.products, id);
    product.setActive(active);
    await this.products.save(product);
  }
}
