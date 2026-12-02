// T-3402 · сканування штрих-коду на касі: код знаходить варіант, вимкнений
// варіант не продається, невідомий код → 404.
import { qrPayload } from '../domain/barcode';
import { AddShopVariantHandler } from './add-variant';
import { CreateShopProductHandler } from './create-product';
import { ShopProductNotFoundError } from './shop-errors';
import { InMemoryShopProductRepository } from './shop.fakes';
import { FindShopVariantByBarcodeHandler } from './variant-lookup';

const EAN = '4820123456784';

async function harness() {
  const products = new InMemoryShopProductRepository();
  const { id } = await new CreateShopProductHandler(products).handle({ name: 'Pomade' });
  const addVariant = new AddShopVariantHandler(products);
  const { variantId } = await addVariant.handle({
    productId: id,
    name: '100 ml',
    sku: 'pom-100',
    price: 74_900,
    barcode: EAN,
    cost: 45_000,
  });
  return {
    products,
    productId: id,
    variantId,
    scan: new FindShopVariantByBarcodeHandler(products),
  };
}

describe('shop variant scan by barcode (T-3402)', () => {
  it('finds the variant behind a scanned EAN-13', async () => {
    const { scan, productId, variantId } = await harness();
    expect(await scan.handle(` ${EAN} `)).toEqual({
      productId,
      variantId,
      sku: 'pom-100',
      price: 74_900,
      barcode: EAN,
    });
  });

  it('treats the QR label and the barcode as the same product', async () => {
    const { scan, products, variantId } = await harness();
    expect(qrPayload('POM-100')).toBe('fade:shop:pom-100');
    const product = await products.findByVariantId(variantId);
    expect(product?.propsSnapshot.variants[0]?.barcode?.value).toBe(EAN);
    expect((await scan.handle(EAN)).sku).toBe('pom-100');
  });

  it('reports an unknown or disabled code instead of selling it', async () => {
    const { scan, products } = await harness();
    await expect(scan.handle('0000000000000')).rejects.toBeInstanceOf(ShopProductNotFoundError);
    const product = (await products.findVisible())[0];
    const variant = product?.propsSnapshot.variants[0];
    if (!product || !variant) throw new Error('fixture is missing');
    product.updateVariant(variant.id, { active: false });
    await products.save(product);
    await expect(scan.handle(EAN)).rejects.toBeInstanceOf(ShopProductNotFoundError);
  });

  it('keeps cost out of the scan result but available as margin', async () => {
    const { scan, products, variantId } = await harness();
    const scanned = await scan.handle(EAN);
    expect(Object.keys(scanned).sort()).toEqual([
      'barcode',
      'price',
      'productId',
      'sku',
      'variantId',
    ]);
    const product = await products.findByVariantId(variantId);
    expect(product?.propsSnapshot.variants[0]?.cost).toBe(45_000);
  });
});
