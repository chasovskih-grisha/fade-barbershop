// Спільний харнес тестів магазину (T-270): справжні хендлери й агрегат,
// підмінені лише зовнішні порти — сховище і медіа-бакет.
import { MemPublicMediaStorage } from '../../shared/media/public-media-storage.fakes';
import { AddShopVariantHandler, UpdateShopVariantHandler } from './add-variant';
import { CreateShopProductHandler } from './create-product';
import { ListShopProductsHandler } from './list-products';
import { SetShopProductActiveHandler } from './set-product-active';
import { SetShopStockHandler } from './set-stock';
import { InMemoryShopProductRepository } from './shop.fakes';
import { UpdateShopProductHandler } from './update-product';
import { UploadShopProductPhotoHandler } from './upload-product-photo';

export const LOCATION = '1f0e0c3a-1111-4a4a-8a8a-000000000001';
export const OTHER_LOCATION = '1f0e0c3a-2222-4a4a-8a8a-000000000002';

export function setup() {
  const products = new InMemoryShopProductRepository();
  const media = new MemPublicMediaStorage();
  return {
    products,
    media,
    create: new CreateShopProductHandler(products),
    update: new UpdateShopProductHandler(products),
    setActive: new SetShopProductActiveHandler(products),
    addVariant: new AddShopVariantHandler(products),
    updateVariant: new UpdateShopVariantHandler(products),
    setStock: new SetShopStockHandler(products),
    list: new ListShopProductsHandler(products),
    uploadPhoto: new UploadShopProductPhotoHandler(products, media),
  };
}

/** Товар із варіантом на 100 мл і трьома одиницями на локації. */
export async function stockedProduct() {
  const ctx = setup();
  const { id } = await ctx.create.handle({
    name: 'Pomade',
    description: '  Matte  ',
    brand: 'FADE Care',
    category: 'styling',
  });
  const { variantId } = await ctx.addVariant.handle({
    productId: id,
    name: '100 ml',
    sku: 'POM-100',
    price: 74_900,
  });
  await ctx.setStock.handle({ productId: id, variantId, locationId: LOCATION, quantity: 3 });
  return { ...ctx, id, variantId };
}
