import type { ChangeShopCartLineHandler, AddShopCartLineHandler, GetShopCartHandler } from '../application/cart';
import type { CancelShopOrderHandler, ListShopOrdersHandler, PlaceShopOrderHandler } from '../application/checkout';
import type { CancelShopReservationHandler, CreateShopReservationHandler, ListShopReservationsHandler, PickUpShopReservationHandler } from '../application/reservations';
import type { ShopReservationSweep } from '../application/reservation-sweep';

/** Токен зібраних залежностей HTTP-поверхні замовлень (провайдер у модулі). */
export const SHOP_ORDERING_IO = Symbol('SHOP_ORDERING_IO');

export interface ShopOrderingDeps {
  addToCart: AddShopCartLineHandler;
  changeCart: ChangeShopCartLineHandler;
  getCart: GetShopCartHandler;
  placeOrder: PlaceShopOrderHandler;
  listOrders: ListShopOrdersHandler;
  cancelOrder: CancelShopOrderHandler;
  createReservation: CreateShopReservationHandler;
  cancelReservation: CancelShopReservationHandler;
  pickUpReservation: PickUpShopReservationHandler;
  listReservations: ListShopReservationsHandler;
  sweepReservations: ShopReservationSweep;
}

export type CartLineDto = {
  variantId: string;
  locationId: string;
  quantity: number;
};

export type PlaceOrderDto = {
  deliveryKind: 'pickup' | 'nova_poshta';
  locationId?: string;
  city?: string;
  warehouse?: string;
  deliveryCost?: number;
};

export type ReserveDto = {
  variantId: string;
  locationId: string;
  quantity: number;
  hours?: number;
};
