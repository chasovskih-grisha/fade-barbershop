// Пошук варіанта за штрих-кодом (T-3402): каса сканує етикетку і хоче ціну та
// ID варіанта, а не всю картку товару. Вимкнений варіант не продається навіть
// тоді, коли код ще наклеєний на полиці.
import type { ShopProductRepository } from '../domain/ports';
import { ShopProductNotFoundError } from './shop-errors';

export interface ScannedShopVariant {
  productId: string;
  variantId: string;
  sku: string;
  price: number;
  barcode: string;
}

export class FindShopVariantByBarcodeHandler {
  constructor(private readonly products: ShopProductRepository) {}

  async handle(barcode: string): Promise<ScannedShopVariant> {
    const code = barcode.trim();
    const product = await this.products.findByBarcode(code);
    if (!product) throw new ShopProductNotFoundError(code);
    const variant = product.propsSnapshot.variants.find(
      (entry) => entry.active && entry.barcode?.value === code
    );
    if (!variant || !variant.barcode) throw new ShopProductNotFoundError(code);
    return {
      productId: product.id,
      variantId: variant.id,
      sku: variant.sku,
      price: variant.price,
      barcode: variant.barcode.value,
    };
  }
}
