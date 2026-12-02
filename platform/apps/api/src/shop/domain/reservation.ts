// Резерв «до каси» (T-271, SHOP-010…013): товар відкладено на локації на 48
// годин (налаштовується), сток списано при створенні. Клієнт забирає на касі
// (picked_up), скасовує сам (cancelled) або резерв спливає (expired) — у двох
// останніх випадках сток повертається.
import { uuidv7 } from '@fade/domain-shared';
import { InvalidShopProductError, requiredText } from './product-rules';
import { assertStockQuantity } from './product-rules';

export type ShopReservationStatus = 'active' | 'picked_up' | 'cancelled' | 'expired';

export interface ShopReservationProps {
  id: string;
  clientId: string;
  variantId: string;
  locationId: string;
  quantity: number;
  status: ShopReservationStatus;
  createdAt: Date;
  expiresAt: Date;
  closedAt: Date | null;
}

/** 48 годин за замовчуванням (SHOP-010); адмінка передає своє значення. */
export const RESERVE_HOURS = 48;

export interface NewShopReservation {
  clientId: string;
  variantId: string;
  locationId: string;
  quantity: number;
  now: Date;
  hours?: number;
  id?: string;
}

export class ShopReservation {
  private constructor(private readonly props: ShopReservationProps) {}

  static restore(props: ShopReservationProps): ShopReservation {
    return new ShopReservation(props);
  }

  static create(input: NewShopReservation): ShopReservation {
    const quantity = assertStockQuantity(input.quantity);
    if (quantity === 0) throw new InvalidShopProductError('Reserve quantity must be at least 1');
    const hours = input.hours ?? RESERVE_HOURS;
    if (!Number.isInteger(hours) || hours <= 0)
      throw new InvalidShopProductError('Reserve window must be whole positive hours');
    return new ShopReservation({
      id: input.id ?? uuidv7(),
      clientId: requiredText(input.clientId, 'Client'),
      variantId: requiredText(input.variantId, 'Variant'),
      locationId: requiredText(input.locationId, 'Location'),
      quantity,
      status: 'active',
      createdAt: input.now,
      expiresAt: new Date(input.now.getTime() + hours * 3_600_000),
      closedAt: null,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get status(): ShopReservationStatus {
    return this.props.status;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get propsSnapshot(): ShopReservationProps {
    return { ...this.props };
  }

  isActive(): boolean {
    return this.props.status === 'active';
  }

  /** Сплив розраховано на годинник, а не на таймер: перевірка при кожному русі. */
  isExpiredAt(now: Date): boolean {
    return this.isActive() && now.getTime() >= this.props.expiresAt.getTime();
  }

  pickUp(now: Date): void {
    this.assertActive('picked up');
    this.close('picked_up', now);
  }

  cancel(now: Date): void {
    this.assertActive('cancelled');
    this.close('cancelled', now);
  }

  expire(now: Date): void {
    if (!this.isExpiredAt(now))
      throw new InvalidShopProductError('Reserve can only expire after its deadline');
    this.close('expired', now);
  }

  private close(status: ShopReservationStatus, now: Date): void {
    this.props.status = status;
    this.props.closedAt = now;
  }

  private assertActive(action: string): void {
    if (!this.isActive())
      throw new InvalidShopProductError(
        `Reserve ${this.props.id} is ${this.props.status} and cannot be ${action}`
      );
  }
}
