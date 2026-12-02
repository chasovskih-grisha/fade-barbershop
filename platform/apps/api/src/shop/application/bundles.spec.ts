// T-3402 · бандли: ціну одиниці беремо з варіанта, а не з запиту; набір із
// невідомим варіантом або дорожчий за частини не створюється.
import { InvalidShopProductError } from '../domain/product-rules';
import { AddShopVariantHandler } from './add-variant';
import { InMemoryShopBundleRepository } from './bundle.fakes';
import {
  CreateShopBundleHandler,
  ListShopBundlesHandler,
  SetShopBundleActiveHandler,
  ShopBundleNotFoundError,
} from './bundles';
import { CreateShopProductHandler } from './create-product';
import { ShopProductNotFoundError } from './shop-errors';
import { InMemoryShopProductRepository } from './shop.fakes';

/** Товар із двома варіантами: набір із них коштує 110 000 копійок поштучно. */
async function harness() {
  const products = new InMemoryShopProductRepository();
  const bundles = new InMemoryShopBundleRepository();
  const { id } = await new CreateShopProductHandler(products).handle({ name: 'Care kit' });
  const addVariant = new AddShopVariantHandler(products);
  const oil = await addVariant.handle({
    productId: id,
    name: 'Oil 100 ml',
    sku: 'OIL-100',
    price: 20_000,
  });
  const comb = await addVariant.handle({ productId: id, name: 'Comb', sku: 'COMB', price: 90_000 });
  return {
    products,
    bundles,
    oil: oil.variantId,
    comb: comb.variantId,
    createBundle: new CreateShopBundleHandler(products, bundles),
    list: new ListShopBundlesHandler(bundles),
    setActive: new SetShopBundleActiveHandler(bundles),
  };
}

describe('shop bundles (T-3402)', () => {
  it('prices a bundle from its variants and reports the saving', async () => {
    const { createBundle, bundles, oil, comb } = await harness();
    const { id } = await createBundle.handle({
      name: ' Beard kit ',
      price: 100_000,
      items: [
        { variantId: oil, quantity: 1 },
        { variantId: comb, quantity: 1 },
      ],
    });
    const bundle = await bundles.findById(id);
    expect(bundle?.propsSnapshot).toMatchObject({ name: 'Beard kit', price: 100_000 });
    expect(bundle?.itemsTotal()).toBe(110_000);
    expect(bundle?.savings()).toBe(10_000);
  });

  it('refuses a variant that is not in the catalog', async () => {
    const { createBundle } = await harness();
    await expect(
      createBundle.handle({ name: 'Kit', price: 100, items: [{ variantId: 'ghost', quantity: 1 }] })
    ).rejects.toBeInstanceOf(ShopProductNotFoundError);
  });

  it('refuses a bundle priced above the sum of its parts', async () => {
    const { createBundle, oil } = await harness();
    await expect(
      createBundle.handle({ name: 'Deal', price: 30_000, items: [{ variantId: oil, quantity: 1 }] })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
  });

  it('lists bundles and keeps a deactivated one out of the storefront', async () => {
    const { createBundle, list, setActive, bundles, oil } = await harness();
    const { id } = await createBundle.handle({
      name: 'Kit',
      price: 20_000,
      items: [{ variantId: oil, quantity: 1 }],
    });
    expect((await list.handle()).map((bundle) => bundle.id)).toEqual([id]);
    await setActive.handle(id, false);
    expect((await bundles.findById(id))?.propsSnapshot.active).toBe(false);
    await expect(setActive.handle('ghost', true)).rejects.toBeInstanceOf(ShopBundleNotFoundError);
  });
});
