// Оформлення (T-274): друга перевірка стоку — під час створення замовлення
// (SHOP-020). Замовлення народжується в статусі `new` без оплати; гроші й чеки
// — T-275. Скасування до відправки повертає сток (SHOP-025).
import { ShopOrder } from '../domain/order';
import type { ShopDelivery } from '../domain/order';
import type { ShopCartRepository, ShopClock, ShopOrderRepository, ShopOutbox } from '../domain/ports';
import { orderCancelled, orderPlaced } from '../domain/shop-events';
import { ShopCartEmptyError, ShopOrderNotFoundError } from './shop-errors';

export interface PlaceShopOrderInput {
  clientId: string;
  delivery: ShopDelivery;
  deliveryCost?: number;
}

export interface PlaceOrderDeps {
  carts: ShopCartRepository;
  orders: ShopOrderRepository;
  outbox: ShopOutbox;
  clock: ShopClock;
}

export class PlaceShopOrderHandler {
  constructor(private readonly deps: PlaceOrderDeps) {}

  async handle(input: PlaceShopOrderInput): Promise<{ id: string; number: string; status: string }> {
    const { carts, orders, outbox, clock } = this.deps;
    const cart = await carts.findByClient(input.clientId);
    if (!cart || cart.isEmpty()) throw new ShopCartEmptyError();
    const order = ShopOrder.place({
      clientId: input.clientId,
      delivery: input.delivery,
      ...(input.deliveryCost !== undefined ? { deliveryCost: input.deliveryCost } : {}),
      lines: cart.lines.map((line) => ({
        variantId: line.variantId,
        locationId: line.locationId,
        name: line.name,
        sku: line.sku,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
      })),
      now: clock.now(),
    });
    await orders.place(order, order.stockDeductions());
    await carts.clear(input.clientId);
    await outbox.append([orderPlaced(order)]);
    return { id: order.id, number: order.number, status: order.status };
  }
}

/** «Мої замовлення» (SHOP-ACC-01): статуси й трек-номер, без чужого. */
export class ListShopOrdersHandler {
  constructor(private readonly orders: ShopOrderRepository) {}

  async handle(clientId: string) {
    const rows = await this.orders.findByClient(clientId);
    return rows.map((row) => row.propsSnapshot);
  }
}

export class CancelShopOrderHandler {
  constructor(
    private readonly orders: ShopOrderRepository,
    private readonly outbox: ShopOutbox,
    private readonly clock: ShopClock
  ) {}

  /** `clientId` з сесії: чуже замовлення відповідає 404, як і неіснуюче. */
  async handle(orderId: string, clientId?: string): Promise<void> {
    const order = await this.orders.findById(orderId);
    if (!order) throw new ShopOrderNotFoundError(orderId);
    if (clientId && order.propsSnapshot.clientId !== clientId)
      throw new ShopOrderNotFoundError(orderId);
    order.cancel(this.clock.now());
    await this.orders.cancel(order);
    await this.outbox.append([orderCancelled(order)]);
  }
}
