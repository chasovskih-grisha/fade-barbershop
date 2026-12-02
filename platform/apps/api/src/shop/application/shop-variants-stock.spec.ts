// T-270 · варіанти з власною ціною, сток по локаціях і фото в медіа-бакеті
// (SHOP-003). Тест іде через справжні хендлери, агрегат і медіа-порт.
import { InvalidShopProductError } from '../domain/product';
import { LOCATION, OTHER_LOCATION, stockedProduct } from './shop.spec.setup';

describe('Shop variants and stock (T-270)', () => {
  it('keeps stock per location and refuses a purchase where it is empty', async () => {
    const { id, variantId, products, setStock } = await stockedProduct();
    const product = await products.findById(id);
    expect(product?.stockAt(variantId, LOCATION)).toBe(3);
    expect(product?.stockAt(variantId, OTHER_LOCATION)).toBe(0);
    expect(product?.purchasableAt(LOCATION)).toBe(true);
    expect(product?.purchasableAt(OTHER_LOCATION)).toBe(false);
    await setStock.handle({ productId: id, variantId, locationId: OTHER_LOCATION, quantity: 1 });
    expect((await products.findById(id))?.purchasableAt(OTHER_LOCATION)).toBe(true);
    await setStock.handle({ productId: id, variantId, locationId: LOCATION, quantity: 0 });
    expect((await products.findById(id))?.purchasableAt(LOCATION)).toBe(false);
  });

  it('rejects bad prices, stock and duplicate SKUs', async () => {
    const { id, addVariant, setStock, variantId } = await stockedProduct();
    await expect(
      addVariant.handle({ productId: id, name: '200 ml', sku: 'POM-200', price: -1 })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
    await expect(
      addVariant.handle({ productId: id, name: '200 ml', sku: 'POM-200', price: 12.5 })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
    await expect(
      addVariant.handle({ productId: id, name: '200 ml', sku: ' pom-100 ', price: 100 })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
    await expect(
      setStock.handle({ productId: id, variantId, locationId: LOCATION, quantity: -2 })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
  });

  it('moves the price of an existing variant', async () => {
    const { id, variantId, products, updateVariant } = await stockedProduct();
    await updateVariant.handle({ productId: id, variantId, price: 81_000 });
    const variant = (await products.findById(id))?.propsSnapshot.variants[0];
    expect(variant?.price).toBe(81_000);
  });

  it('uploads the photo through the media port and replaces the previous object', async () => {
    const { id, products, media, uploadPhoto } = await stockedProduct();
    const first = await uploadPhoto.handle({
      productId: id,
      bytes: new Uint8Array([1, 2, 3]),
      contentType: 'image/jpeg',
    });
    expect(first.url.startsWith(media.publicUrl(''))).toBe(true);
    expect(first.objectKey.startsWith(`shop/products/${id}/`)).toBe(true);
    expect((await products.findById(id))?.photoUrl).toBe(first.url);

    const second = await uploadPhoto.handle({
      productId: id,
      bytes: new Uint8Array([4, 5]),
      contentType: 'image/png',
    });
    expect((await products.findById(id))?.photoUrl).toBe(second.url);
    expect(media.objects.has(first.objectKey)).toBe(false);
    expect(media.objects.has(second.objectKey)).toBe(true);
  });

  it('accepts only public CDN photo URLs, never signed ones (SHOP-003)', async () => {
    const { id, products, media } = await stockedProduct();
    const product = await products.findById(id);
    expect(() => product?.attachPhoto('https://cdn.test/a.jpg?X-Amz-Signature=abc')).toThrow(
      InvalidShopProductError
    );
    expect(() => product?.attachPhoto('/relative/pomade.jpg')).toThrow(InvalidShopProductError);
    const url = media.publicUrl('shop/products/pomade.webp');
    product?.attachPhoto(url);
    expect((await products.findById(id))?.photoUrl).toBe(url);
  });
});
