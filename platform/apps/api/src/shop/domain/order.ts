// Замовлення (T-274): створюється в статусі `new` без оплати — оплата й
// чеки належать T-275. Перехідні ворота описані тут, щоб «Мої замовлення»
// (SHOP-ACC-01) і скасування до відправки (SHOP-025) не розходились із UI.
import { uuidv7 } from '@fade/domain-shared';
import { assertShopPrice, InvalidShopProductError, requiredText } from './product-rules';
import { normalizeDelivery, orderNumber, positiveQuantity } from './order-rules';
import type { ShopDelivery, ShopOrderLineProps, ShopOrderProps, ShopOrderStatus } from './order-types';

export type { ShopDelivery, ShopOrderLineProps, ShopOrderProps, ShopOrderStatus } from './order-types';

export interface NewShopOrder {
  clientId: string;
  delivery: ShopDelivery;
  lines: ShopOrderLineProps[];
  now: Date;
  deliveryCost?: number;
  id?: string;
  number?: string;
}

const BEFORE_SHIPMENT = new Set<ShopOrderStatus>(['new', 'paid', 'packing']);

export class ShopOrder {
  private constructor(private readonly props: ShopOrderProps) {}

  static restore(props: ShopOrderProps): ShopOrder {
    return new ShopOrder({ ...props, lines: props.lines.map((line) => ({ ...line })) });
  }

  static place(input: NewShopOrder): ShopOrder {
    const delivery = normalizeDelivery(input.delivery);
    const lines = input.lines.map((line) => ({
      ...line,
      quantity: positiveQuantity(line.quantity, 'Order line quantity'),
      unitPrice: assertShopPrice(line.unitPrice),
    }));
    if (lines.length === 0) throw new InvalidShopProductError('Order needs at least one line');
    const deliveryCost = assertShopPrice(input.deliveryCost ?? 0);
    const total = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0) + deliveryCost;
    return new ShopOrder({
      id: input.id ?? uuidv7(),
      number: input.number ?? orderNumber(),
      clientId: requiredText(input.clientId, 'Client'),
      status: 'new',
      delivery,
      lines,
      deliveryCost,
      total,
      trackNumber: null,
      createdAt: input.now,
      updatedAt: input.now,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get number(): string {
    return this.props.number;
  }

  get status(): ShopOrderStatus {
    return this.props.status;
  }

  get propsSnapshot(): ShopOrderProps {
    return { ...this.props, delivery: { ...this.props.delivery }, lines: this.props.lines.map((line) => ({ ...line })) };
  }

  /** Заряджає сток, який позиції замовлення займають у локаціях. */
  stockDeductions(): Array<{ variantId: string; locationId: string; quantity: number }> {
    return this.props.lines.map((line) => ({
      variantId: line.variantId,
      locationId: line.locationId,
      quantity: line.quantity,
    }));
  }

  markPaid(now: Date): void {
    this.move('paid', ['new'], now);
  }

  startPacking(now: Date): void {
    this.move('packing', ['paid'], now);
  }

  markShipped(now: Date, trackNumber: string): void {
    if (this.props.delivery.kind !== 'nova_poshta')
      throw new InvalidShopProductError('Only a Nova Poshta order is shipped');
    this.props.trackNumber = requiredText(trackNumber, 'Track number');
    this.move('shipped', ['packing'], now);
  }

  markReadyForPickup(now: Date): void {
    if (this.props.delivery.kind !== 'pickup')
      throw new InvalidShopProductError('Only a self-pickup order is ready for pickup');
    this.move('ready_pickup', ['packing'], now);
  }

  complete(now: Date): void {
    this.move('completed', ['shipped', 'ready_pickup'], now);
  }

  /** Скасувати можна лише до відправки — далі це повернення через адмінку. */
  cancel(now: Date): void {
    if (!BEFORE_SHIPMENT.has(this.props.status))
      throw new InvalidShopProductError(`Order ${this.props.number} is ${this.props.status}`);
    this.move('cancelled', [...BEFORE_SHIPMENT], now);
  }

  markRefunded(now: Date): void {
    this.move('refunded', ['cancelled'], now);
  }

  private move(to: ShopOrderStatus, from: ShopOrderStatus[], now: Date): void {
    if (!from.includes(this.props.status))
      throw new InvalidShopProductError(
        `Order ${this.props.number} cannot move from ${this.props.status} to ${to}`
      );
    this.props.status = to;
    this.props.updatedAt = now;
  }
}
