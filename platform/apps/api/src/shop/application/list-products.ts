import type { ShopProductProps } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';

export type ShopListScope = 'admin' | 'store';

/**
 * Адмінка бачить усі товари (включно з вимкненими), вітрина — лише видимі:
 * фільтр живе в запиті репозиторію, тож вимкнення діє одразу.
 */
export class ListShopProductsHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(scope: ShopListScope): Promise<ShopProductProps[]> {
    const items =
      scope === 'store' ? await this.products.findVisible() : await this.products.findAll();
    return items.map((product) => product.propsSnapshot);
  }
}
