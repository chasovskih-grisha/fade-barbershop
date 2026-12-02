// T-270 · SHOP-002: товар живе у власному контексті магазину, а вимкнений
// товар зникає з вітрини негайно. Тест іде через справжні хендлери й агрегат.
import { InvalidShopProductError } from '../domain/product';
import { ShopProductNotFoundError } from './shop-errors';
import { setup, stockedProduct } from './shop.spec.setup';

describe('Shop catalogue products (T-270)', () => {
  it('creates a product and trims its fields', async () => {
    const { create, products } = setup();
    const { id } = await create.handle({
      name: '  Pomade ',
      description: '  Matte ',
      brand: ' FADE Care ',
      category: ' styling ',
    });
    expect((await products.findById(id))?.propsSnapshot).toMatchObject({
      name: 'Pomade',
      description: 'Matte',
      brand: 'FADE Care',
      category: 'styling',
      photoUrl: null,
      active: true,
    });
  });

  it('rejects an empty name but clears optional fields on update', async () => {
    const { create, update, products } = setup();
    await expect(create.handle({ name: '   ' })).rejects.toBeInstanceOf(InvalidShopProductError);
    const { id } = await create.handle({ name: 'Shampoo', description: 'Daily' });
    await update.handle({ id, name: ' Beard shampoo ', description: '' });
    expect((await products.findById(id))?.propsSnapshot).toMatchObject({
      name: 'Beard shampoo',
      description: null,
    });
  });

  it('drops a disabled product from the storefront immediately (SHOP-002)', async () => {
    const { id, list, setActive } = await stockedProduct();
    expect((await list.handle('store')).map((item) => item.id)).toEqual([id]);
    await setActive.handle(id, false);
    expect(await list.handle('store')).toEqual([]);
    expect((await list.handle('admin')).map((item) => item.id)).toEqual([id]);
    await setActive.handle(id, true);
    expect((await list.handle('store')).map((item) => item.id)).toEqual([id]);
  });

  it('keeps a product without variants in the admin list only', async () => {
    const { create, list } = setup();
    const { id } = await create.handle({ name: 'Comb' });
    expect(await list.handle('store')).toEqual([]);
    expect((await list.handle('admin')).map((item) => item.id)).toEqual([id]);
  });

  it('hides a product whose variants are all inactive', async () => {
    const { id, variantId, list, updateVariant } = await stockedProduct();
    await updateVariant.handle({ productId: id, variantId, active: false });
    expect(await list.handle('store')).toEqual([]);
  });

  it('reports a missing product instead of writing a ghost row', async () => {
    const { update, setActive, list } = setup();
    await expect(update.handle({ id: 'nope', name: 'X' })).rejects.toBeInstanceOf(
      ShopProductNotFoundError
    );
    await expect(setActive.handle('nope', true)).rejects.toBeInstanceOf(ShopProductNotFoundError);
    expect(await list.handle('admin')).toEqual([]);
  });
});
