// Токен зібраних залежностей HTTP-поверхні замовлень (провайдер у модулі).
import { CancelShopOrderHandler, ListShopOrdersHandler, PlaceShopOrderHandler } from '../application/checkout';
import { AddShopCartLineHandler, ChangeShopCartLineHandler, GetShopCartHandler } from '../application/cart';
import { CancelShopReservationHandler, CreateShopReservationHandler, ListShopReservationsHandler, PickUpShopReservationHandler } from '../application/reservations';
import { ShopReservationSweep } from '../application/reservation-sweep';
import { SHOP_ORDERING_IO } from './shop-ordering.dto';
import type { ShopOrderingDeps } from './shop-ordering.dto';

export const orderingIO = {
  provide: SHOP_ORDERING_IO,
  useFactory: (...deps: unknown[]): ShopOrderingDeps => ({
    addToCart: deps[0] as AddShopCartLineHandler,
    changeCart: deps[1] as ChangeShopCartLineHandler,
    getCart: deps[2] as GetShopCartHandler,
    placeOrder: deps[3] as PlaceShopOrderHandler,
    listOrders: deps[4] as ListShopOrdersHandler,
    cancelOrder: deps[5] as CancelShopOrderHandler,
    createReservation: deps[6] as CreateShopReservationHandler,
    cancelReservation: deps[7] as CancelShopReservationHandler,
    pickUpReservation: deps[8] as PickUpShopReservationHandler,
    listReservations: deps[9] as ListShopReservationsHandler,
    sweepReservations: deps[10] as ShopReservationSweep,
  }),
  inject: [
    AddShopCartLineHandler,
    ChangeShopCartLineHandler,
    GetShopCartHandler,
    PlaceShopOrderHandler,
    ListShopOrdersHandler,
    CancelShopOrderHandler,
    CreateShopReservationHandler,
    CancelShopReservationHandler,
    PickUpShopReservationHandler,
    ListShopReservationsHandler,
    ShopReservationSweep,
  ],
};
