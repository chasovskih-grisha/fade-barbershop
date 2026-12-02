// T-274 · SHOP-020: кошик перевіряє сток при додаванні, оформлення — ще раз;
// замовлення народжується в статусі `new` без оплати.
import { InvalidShopProductError } from '../domain/product';
import { ShopCartEmptyError, ShopStockUnavailableError } from './shop-errors';
import { CLIENT, LOCATION, OTHER_CLIENT, cartWithLine, orderingSetup, stockedVariant } from './ordering.spec.setup';

describe('Shop cart and checkout (T-274)', () => {
  it('checks stock when a line is added and merges a repeated add', async () => {
    const ctx = orderingSetup();
    const { variantId } = await stockedVariant(ctx, 3);
    await ctx.addToCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 2 });
    const cart = await ctx.addToCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 1 });
    expect(cart.lines).toEqual([
      expect.objectContaining({ variantId, locationId: LOCATION, quantity: 3, unitPrice: 74_900, name: 'Pomade · 100 ml' }),
    ]);
    await expect(
      ctx.addToCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 1 })
    ).rejects.toBeInstanceOf(ShopStockUnavailableError);
  });

  it('rechecks stock when the quantity grows and removes a line at zero', async () => {
    const ctx = orderingSetup();
    const { variantId } = await stockedVariant(ctx, 2);
    await cartWithLine(ctx, variantId, 1);
    await expect(
      ctx.changeCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 3 })
    ).rejects.toBeInstanceOf(ShopStockUnavailableError);
    const empty = await ctx.changeCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 0 });
    expect(empty.lines).toEqual([]);
  });

  it('places an order in status new and writes the stock off', async () => {
    const ctx = orderingSetup();
    const { productId, variantId } = await stockedVariant(ctx, 3);
    await cartWithLine(ctx, variantId, 2);
    const placed = await ctx.placeOrder.handle({
      clientId: CLIENT,
      delivery: { kind: 'nova_poshta', city: 'Київ', warehouse: 'Відділення 12' },
    });
    expect(placed.status).toBe('new');
    expect(placed.number).toMatch(/^FADE-[0-9A-F]{8}$/);
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(1);
    expect((await ctx.getCart.handle(CLIENT)).lines).toEqual([]);
    const [order] = await ctx.listOrders.handle(CLIENT);
    expect(order).toMatchObject({
      id: placed.id,
      status: 'new',
      total: 2 * 74_900,
      delivery: { kind: 'nova_poshta', city: 'Київ', warehouse: 'Відділення 12' },
      lines: [{ variantId, quantity: 2, unitPrice: 74_900 }],
    });
    expect(ctx.outbox.types()).toEqual(['shop.order.placed']);
  });

  it('loses the last item to another buyer at checkout and keeps the cart', async () => {
    const ctx = orderingSetup();
    const { variantId } = await stockedVariant(ctx, 1);
    await cartWithLine(ctx, variantId, 1);
    await ctx.createReservation.handle({ clientId: OTHER_CLIENT, variantId, locationId: LOCATION, quantity: 1 });
    await expect(
      ctx.placeOrder.handle({ clientId: CLIENT, delivery: { kind: 'pickup', locationId: LOCATION } })
    ).rejects.toBeInstanceOf(ShopStockUnavailableError);
    expect((await ctx.getCart.handle(CLIENT)).lines).toHaveLength(1);
    expect(await ctx.listOrders.handle(CLIENT)).toEqual([]);
  });

  it('refuses an empty cart and an order without a delivery target', async () => {
    const ctx = orderingSetup();
    await expect(
      ctx.placeOrder.handle({ clientId: CLIENT, delivery: { kind: 'pickup', locationId: LOCATION } })
    ).rejects.toBeInstanceOf(ShopCartEmptyError);
    const { variantId } = await stockedVariant(ctx, 1);
    await cartWithLine(ctx, variantId, 1);
    await expect(
      ctx.placeOrder.handle({ clientId: CLIENT, delivery: { kind: 'nova_poshta', city: 'Київ', warehouse: ' ' } })
    ).rejects.toBeInstanceOf(InvalidShopProductError);
  });

  it('returns the stock when the client cancels before shipment', async () => {
    const ctx = orderingSetup();
    const { productId, variantId } = await stockedVariant(ctx, 2);
    await cartWithLine(ctx, variantId, 2);
    const placed = await ctx.placeOrder.handle({
      clientId: CLIENT,
      delivery: { kind: 'pickup', locationId: LOCATION },
    });
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(0);
    await ctx.cancelOrder.handle(placed.id);
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(2);
    expect((await ctx.listOrders.handle(CLIENT))[0]?.status).toBe('cancelled');
    expect(ctx.outbox.types()).toEqual(['shop.order.placed', 'shop.order.cancelled']);
  });
});
