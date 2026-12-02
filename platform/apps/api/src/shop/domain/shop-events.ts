// Події магазину для outbox (SHOP-013, ADR 0009/0016): резерв «до каси» і
// замовлення. Тип і payload фіксовані — аналітика читає їх, не домен.
import type { ShopReservation } from './reservation';
import type { ShopOrder } from './order';

export interface ShopEvent {
  type: string;
  /** Агрегат, до якого належить подія: outbox-реле групує за ним. */
  aggregateId: string;
  payload: Record<string, unknown>;
}

export function reservationCreated(reservation: ShopReservation): ShopEvent {
  const props = reservation.propsSnapshot;
  return {
    type: 'shop.reservation.created',
    aggregateId: props.id,
    payload: {
      reservationId: props.id,
      clientId: props.clientId,
      variantId: props.variantId,
      locationId: props.locationId,
      quantity: props.quantity,
      expiresAt: props.expiresAt.toISOString(),
    },
  };
}

export function reservationPickedUp(reservation: ShopReservation): ShopEvent {
  const props = reservation.propsSnapshot;
  return {
    type: 'shop.reservation.picked_up',
    aggregateId: props.id,
    payload: {
      reservationId: props.id,
      clientId: props.clientId,
      variantId: props.variantId,
      locationId: props.locationId,
      quantity: props.quantity,
      pickedUpAt: (props.closedAt ?? props.createdAt).toISOString(),
    },
  };
}

export function reservationExpired(reservation: ShopReservation): ShopEvent {
  const props = reservation.propsSnapshot;
  return {
    type: 'shop.reservation.expired',
    aggregateId: props.id,
    payload: {
      reservationId: props.id,
      clientId: props.clientId,
      variantId: props.variantId,
      locationId: props.locationId,
      quantity: props.quantity,
      expiresAt: props.expiresAt.toISOString(),
    },
  };
}

export function reservationCancelled(reservation: ShopReservation): ShopEvent {
  const props = reservation.propsSnapshot;
  return {
    type: 'shop.reservation.cancelled',
    aggregateId: props.id,
    payload: {
      reservationId: props.id,
      clientId: props.clientId,
      variantId: props.variantId,
      locationId: props.locationId,
      quantity: props.quantity,
      stockReturned: true,
    },
  };
}

export function orderPlaced(order: ShopOrder): ShopEvent {
  const props = order.propsSnapshot;
  return {
    type: 'shop.order.placed',
    aggregateId: props.id,
    payload: {
      orderId: props.id,
      number: props.number,
      clientId: props.clientId,
      status: props.status,
      total: props.total,
      lines: props.lines.length,
      deliveryKind: props.delivery.kind,
    },
  };
}

export function orderCancelled(order: ShopOrder): ShopEvent {
  const props = order.propsSnapshot;
  return {
    type: 'shop.order.cancelled',
    aggregateId: props.id,
    payload: {
      orderId: props.id,
      number: props.number,
      clientId: props.clientId,
      stockReturned: true,
    },
  };
}
