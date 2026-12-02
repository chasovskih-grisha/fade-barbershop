// Харнес тестів замовлень (T-271/T-274): справжні агрегати й хендлери,
// підмінені лише сховища, outbox і годинник.
import { AddShopCartLineHandler, ChangeShopCartLineHandler, GetShopCartHandler } from './cart';
import { CancelShopOrderHandler, ListShopOrdersHandler, PlaceShopOrderHandler } from './checkout';
import { AddShopVariantHandler } from './add-variant';
import { CreateShopProductHandler } from './create-product';
import { SetShopStockHandler } from './set-stock';
import { InMemoryShopCartRepository, InMemoryShopOrderRepository, InMemoryShopReservationRepository } from './ordering.fakes';
import { FixedShopClock, RecordingShopOutbox } from './ordering-doubles.fakes';
import { CancelShopReservationHandler, CreateShopReservationHandler, ListShopReservationsHandler, PickUpShopReservationHandler } from './reservations';
import { ShopReservationSweep } from './reservation-sweep';
import { InMemoryShopProductRepository } from './shop.fakes';

export const LOCATION = '1f0e0c3a-1111-4a4a-8a8a-000000000001';
export const CLIENT = '2a0e0c3a-3333-4a4a-8a8a-000000000003';
export const OTHER_CLIENT = '2a0e0c3a-4444-4a4a-8a8a-000000000004';

export function orderingSetup() {
  const products = new InMemoryShopProductRepository();
  const reservations = new InMemoryShopReservationRepository();
  const carts = new InMemoryShopCartRepository();
  const orders = new InMemoryShopOrderRepository(products);
  const outbox = new RecordingShopOutbox();
  const clock = new FixedShopClock();
  return {
    products,
    reservations,
    carts,
    orders,
    outbox,
    clock,
    createProduct: new CreateShopProductHandler(products),
    addVariant: new AddShopVariantHandler(products),
    setStock: new SetShopStockHandler(products),
    createReservation: new CreateShopReservationHandler({ products, reservations, outbox, clock }),
    cancelReservation: new CancelShopReservationHandler({ products, reservations, outbox, clock }),
    pickUpReservation: new PickUpShopReservationHandler({ reservations, outbox, clock }),
    sweepReservations: new ShopReservationSweep({ products, reservations, outbox, clock }),
    listReservations: new ListShopReservationsHandler(reservations),
    addToCart: new AddShopCartLineHandler(products, carts),
    changeCart: new ChangeShopCartLineHandler(products, carts),
    getCart: new GetShopCartHandler(carts),
    placeOrder: new PlaceShopOrderHandler({ carts, orders, outbox, clock }),
    listOrders: new ListShopOrdersHandler(orders),
    cancelOrder: new CancelShopOrderHandler(orders, outbox, clock),
  };
}

/** Товар із варіантом POM-100 за 749 ₴ і заданим стоком на локації. */
export async function stockedVariant(
  ctx: ReturnType<typeof orderingSetup>,
  quantity = 3,
  price = 74_900
) {
  const { id: productId } = await ctx.createProduct.handle({ name: 'Pomade', brand: 'FADE Care' });
  const { variantId } = await ctx.addVariant.handle({
    productId,
    name: '100 ml',
    sku: `POM-${quantity}-${price}`,
    price,
  });
  await ctx.setStock.handle({ productId, variantId, locationId: LOCATION, quantity });
  return { productId, variantId };
}

export async function cartWithLine(
  ctx: ReturnType<typeof orderingSetup>,
  variantId: string,
  quantity = 2
) {
  await ctx.addToCart.handle({ clientId: CLIENT, variantId, locationId: LOCATION, quantity });
  return ctx.getCart.handle(CLIENT);
}
