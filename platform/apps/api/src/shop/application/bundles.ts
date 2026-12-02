// Бандли магазину (T-3402): адмінка складає комплект із живих варіантів, а
// ціну одиниці бере з варіанта — запит не може назвати власну ціну і зламати
// знижку набору. Набір без жодного доступного варіанта не створюється.
import { ShopBundle, type ShopBundleProps } from '../domain/bundle';
import { InvalidShopProductError } from '../domain/product-rules';
import type { ShopBundleRepository, ShopProductRepository } from '../domain/ports';
import { ShopProductNotFoundError } from './shop-errors';

export class ShopBundleNotFoundError extends Error {
  constructor(id: string) {
    super(`Shop bundle ${id} not found`);
    this.name = 'ShopBundleNotFound';
  }
}

export interface BundleItemInput {
  variantId: string;
  quantity: number;
}

export interface CreateShopBundleInput {
  name: string;
  kind?: string;
  price: number;
  items: BundleItemInput[];
}

export class CreateShopBundleHandler {
  constructor(
    private readonly products: ShopProductRepository,
    private readonly bundles: ShopBundleRepository
  ) {}

  async handle(input: CreateShopBundleInput): Promise<{ id: string }> {
    const items = [];
    for (const item of input.items) {
      const product = await this.products.findByVariantId(item.variantId);
      if (!product) throw new ShopProductNotFoundError(item.variantId);
      const variant = product.propsSnapshot.variants.find((entry) => entry.id === item.variantId);
      if (!variant || !variant.active)
        throw new InvalidShopProductError(`Variant ${item.variantId} is not on sale`);
      items.push({ variantId: variant.id, quantity: item.quantity, unitPrice: variant.price });
    }
    const bundle = ShopBundle.create({ ...input, items });
    await this.bundles.save(bundle);
    return { id: bundle.id };
  }
}

export class ListShopBundlesHandler {
  constructor(private readonly bundles: ShopBundleRepository) {}

  async handle(): Promise<ShopBundleProps[]> {
    const rows = await this.bundles.findAll();
    return rows.map((bundle) => bundle.propsSnapshot);
  }
}

export class SetShopBundleActiveHandler {
  constructor(private readonly bundles: ShopBundleRepository) {}

  async handle(id: string, active: boolean): Promise<void> {
    const bundle = await this.bundles.findById(id);
    if (!bundle) throw new ShopBundleNotFoundError(id);
    bundle.setActive(active);
    await this.bundles.save(bundle);
  }
}
