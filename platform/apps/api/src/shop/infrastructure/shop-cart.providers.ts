// Провайдери кошика (T-274): сховище товарів (перевірка стоку) і сховище кошика.
import { AddShopCartLineHandler, ChangeShopCartLineHandler, GetShopCartHandler } from '../application/cart';
import { PrismaShopCartRepository } from './prisma-shop-cart.repository';
import { PrismaShopProductRepository } from './prisma-shop-product.repository';

export const SHOP_CART_PROVIDERS = [
  {
    provide: AddShopCartLineHandler,
    useFactory: (products: PrismaShopProductRepository, carts: PrismaShopCartRepository) =>
      new AddShopCartLineHandler(products, carts),
    inject: [PrismaShopProductRepository, PrismaShopCartRepository],
  },
  {
    provide: ChangeShopCartLineHandler,
    useFactory: (products: PrismaShopProductRepository, carts: PrismaShopCartRepository) =>
      new ChangeShopCartLineHandler(products, carts),
    inject: [PrismaShopProductRepository, PrismaShopCartRepository],
  },
  {
    provide: GetShopCartHandler,
    useFactory: (carts: PrismaShopCartRepository) => new GetShopCartHandler(carts),
    inject: [PrismaShopCartRepository],
  },
];
