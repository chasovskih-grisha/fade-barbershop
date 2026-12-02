// Провайдери резерву й замовлень (T-271/T-274). Годинник — системний об'єкт,
// тож фабрики лишаються в межах max-params ≤ 3.
import { CancelShopOrderHandler, ListShopOrdersHandler, PlaceShopOrderHandler } from '../application/checkout';
import { CancelShopReservationHandler, CreateShopReservationHandler, ListShopReservationsHandler, PickUpShopReservationHandler } from '../application/reservations';
import { ShopReservationSweep } from '../application/reservation-sweep';
import type { ShopClock } from '../domain/ports';
import { PrismaShopCartRepository } from './prisma-shop-cart.repository';
import { PrismaShopOrderRepository } from './prisma-shop-order.repository';
import { PrismaShopOutbox } from './prisma-shop-outbox';
import { PrismaShopProductRepository } from './prisma-shop-product.repository';
import { PrismaShopReservationRepository } from './prisma-shop-reservation.repository';

const systemClock: ShopClock = { now: () => new Date() };

const STOCK_DEPS = [PrismaShopProductRepository, PrismaShopReservationRepository, PrismaShopOutbox] as const;

const reservationProvider = <T>(
  token: new (...args: never[]) => T,
  build: (deps: {
    products: PrismaShopProductRepository;
    reservations: PrismaShopReservationRepository;
    outbox: PrismaShopOutbox;
  }) => T
) => ({
  provide: token,
  useFactory: (
    products: PrismaShopProductRepository,
    reservations: PrismaShopReservationRepository,
    outbox: PrismaShopOutbox
  ) => build({ products, reservations, outbox }),
  inject: [...STOCK_DEPS],
});

export const SHOP_ORDERING_PROVIDERS = [
  PrismaShopReservationRepository,
  PrismaShopCartRepository,
  PrismaShopOrderRepository,
  PrismaShopOutbox,
  reservationProvider(
    CreateShopReservationHandler,
    ({ products, reservations, outbox }) =>
      new CreateShopReservationHandler({ products, reservations, outbox, clock: systemClock })
  ),
  reservationProvider(
    CancelShopReservationHandler,
    ({ products, reservations, outbox }) =>
      new CancelShopReservationHandler({ products, reservations, outbox, clock: systemClock })
  ),
  reservationProvider(
    PickUpShopReservationHandler,
    ({ reservations, outbox }) =>
      new PickUpShopReservationHandler({ reservations, outbox, clock: systemClock })
  ),
  reservationProvider(
    ShopReservationSweep,
    ({ products, reservations, outbox }) =>
      new ShopReservationSweep({ products, reservations, outbox, clock: systemClock })
  ),
  {
    provide: ListShopReservationsHandler,
    useFactory: (reservations: PrismaShopReservationRepository) =>
      new ListShopReservationsHandler(reservations),
    inject: [PrismaShopReservationRepository],
  },
  {
    provide: PlaceShopOrderHandler,
    useFactory: (carts: PrismaShopCartRepository, orders: PrismaShopOrderRepository, outbox: PrismaShopOutbox) =>
      new PlaceShopOrderHandler({ carts, orders, outbox, clock: systemClock }),
    inject: [PrismaShopCartRepository, PrismaShopOrderRepository, PrismaShopOutbox],
  },
  {
    provide: ListShopOrdersHandler,
    useFactory: (orders: PrismaShopOrderRepository) => new ListShopOrdersHandler(orders),
    inject: [PrismaShopOrderRepository],
  },
  {
    provide: CancelShopOrderHandler,
    useFactory: (orders: PrismaShopOrderRepository, outbox: PrismaShopOutbox) =>
      new CancelShopOrderHandler(orders, outbox, systemClock),
    inject: [PrismaShopOrderRepository, PrismaShopOutbox],
  },
];
