// T-271 · SHOP-010…013: резерв «до каси» списує сток, спливає за 48 годин і
// повертає його; самовикуп лишає товар проданим. Тест через справжні хендлери.
import { ShopProductNotFoundError, ShopStockUnavailableError } from './shop-errors';
import { CLIENT, LOCATION, OTHER_CLIENT, orderingSetup, stockedVariant } from './ordering.spec.setup';

describe('Shop-lite reserve to cash (T-271)', () => {
  it('reserves goods for 48 hours and writes the location stock off at once', async () => {
    const ctx = orderingSetup();
    const { productId, variantId } = await stockedVariant(ctx, 3);
    const { reservationId, expiresAt } = await ctx.createReservation.handle({
      clientId: CLIENT,
      variantId,
      locationId: LOCATION,
      quantity: 2,
    });
    expect(expiresAt.getTime() - ctx.clock.now().getTime()).toBe(48 * 3_600_000);
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(1);
    expect(ctx.outbox.types()).toEqual(['shop.reservation.created']);
    expect((await ctx.reservations.findById(reservationId))?.status).toBe('active');
    expect(await ctx.listReservations.handle(CLIENT)).toHaveLength(1);
    expect(await ctx.listReservations.handle(OTHER_CLIENT)).toEqual([]);
  });

  it('refuses a reserve larger than what the location has', async () => {
    const ctx = orderingSetup();
    const { variantId } = await stockedVariant(ctx, 1);
    await expect(
      ctx.createReservation.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 2 })
    ).rejects.toBeInstanceOf(ShopStockUnavailableError);
    await expect(
      ctx.createReservation.handle({
        clientId: CLIENT,
        variantId: '1f0e0c3a-9999-4a4a-8a8a-000000000009',
        locationId: LOCATION,
        quantity: 1,
      })
    ).rejects.toBeInstanceOf(ShopProductNotFoundError);
  });

  it('returns the stock when the client cancels or when the reserve expires', async () => {
    const ctx = orderingSetup();
    const { productId, variantId } = await stockedVariant(ctx, 3);
    const first = await ctx.createReservation.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 1 });
    await ctx.cancelReservation.handle(first.reservationId);
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(3);
    await expect(ctx.cancelReservation.handle(first.reservationId)).rejects.toThrow(/cancelled/);

    await ctx.createReservation.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity: 2 });
    ctx.clock.advanceHours(47);
    expect(await ctx.sweepReservations.handle()).toEqual({ expired: 0 });
    ctx.clock.advanceHours(2);
    expect(await ctx.sweepReservations.handle()).toEqual({ expired: 1 });
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(3);
    expect(ctx.outbox.types()).toEqual([
      'shop.reservation.created',
      'shop.reservation.cancelled',
      'shop.reservation.created',
      'shop.reservation.expired',
    ]);
  });

  it('keeps the stock sold when the admin marks the reserve picked up', async () => {
    const ctx = orderingSetup();
    const { productId, variantId } = await stockedVariant(ctx, 2);
    const { reservationId } = await ctx.createReservation.handle({
      clientId: CLIENT,
      variantId,
      locationId: LOCATION,
      quantity: 1,
    });
    await ctx.pickUpReservation.handle(reservationId);
    expect((await ctx.products.findById(productId))?.stockAt(variantId, LOCATION)).toBe(1);
    expect(ctx.outbox.types()).toContain('shop.reservation.picked_up');
    await expect(ctx.pickUpReservation.handle(reservationId)).rejects.toThrow(/picked_up/);
  });

  it('accepts a configured reserve window instead of the 48-hour default', async () => {
    const ctx = orderingSetup();
    const { variantId } = await stockedVariant(ctx, 1);
    const { expiresAt } = await ctx.createReservation.handle({
      clientId: CLIENT,
      variantId,
      locationId: LOCATION,
      quantity: 1,
      hours: 6,
    });
    expect(expiresAt.getTime() - ctx.clock.now().getTime()).toBe(6 * 3_600_000);
  });
});
