import type { ShopProduct } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';
import { ShopProductNotFoundError } from './shop-errors';

/** Спільний крок адмін-команд: знайти товар або віддати 404. */
export async function loadShopProduct(
  products: ShopProductRepository,
  id: string
): Promise<ShopProduct> {
  const product = await products.findById(id);
  if (!product) throw new ShopProductNotFoundError(id);
  return product;
}
