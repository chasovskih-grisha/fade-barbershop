import type { NewShopVariant, ShopVariantChanges } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';
import { loadShopProduct } from './load-product';

export interface AddShopVariantInput extends NewShopVariant {
  productId: string;
}

export interface UpdateShopVariantInput extends ShopVariantChanges {
  productId: string;
  variantId: string;
}

/** Варіанти товару (об'єм/колір): власна ціна в копійках і власний сток. */
export class AddShopVariantHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(input: AddShopVariantInput): Promise<{ variantId: string }> {
    const product = await loadShopProduct(this.products, input.productId);
    const variantId = product.addVariant(input);
    await this.products.save(product);
    return { variantId };
  }
}

export class UpdateShopVariantHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(input: UpdateShopVariantInput): Promise<void> {
    const product = await loadShopProduct(this.products, input.productId);
    const changes: ShopVariantChanges = {};
    if (input.name !== undefined) changes.name = input.name;
    if (input.price !== undefined) changes.price = input.price;
    if (input.barcode !== undefined) changes.barcode = input.barcode;
    if (input.cost !== undefined) changes.cost = input.cost;
    if (input.active !== undefined) changes.active = input.active;
    product.updateVariant(input.variantId, changes);
    await this.products.save(product);
  }
}
