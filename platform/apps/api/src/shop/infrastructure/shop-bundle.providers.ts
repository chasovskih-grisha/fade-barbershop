// Провайдери бандлів (T-3402): хендлери наборів і їхні залежності для адмін-API.
// Як і `shop-cart.providers.ts`, тримаємо їх окремо, щоб модуль лишався списком.
import {
  CreateShopBundleHandler,
  ListShopBundlesHandler,
  SetShopBundleActiveHandler,
} from '../application/bundles';
import { ADMIN_SHOP_BUNDLES_IO } from './admin-shop-bundles.dto';
import type { AdminShopBundlesDeps } from './admin-shop-bundles.dto';
import { PrismaShopBundleRepository } from './prisma-shop-bundle.repository';
import { PrismaShopProductRepository } from './prisma-shop-product.repository';

export const SHOP_BUNDLE_PROVIDERS = [
  PrismaShopBundleRepository,
  {
    provide: CreateShopBundleHandler,
    useFactory: (products: PrismaShopProductRepository, bundles: PrismaShopBundleRepository) =>
      new CreateShopBundleHandler(products, bundles),
    inject: [PrismaShopProductRepository, PrismaShopBundleRepository],
  },
  {
    provide: ListShopBundlesHandler,
    useFactory: (bundles: PrismaShopBundleRepository) => new ListShopBundlesHandler(bundles),
    inject: [PrismaShopBundleRepository],
  },
  {
    provide: SetShopBundleActiveHandler,
    useFactory: (bundles: PrismaShopBundleRepository) => new SetShopBundleActiveHandler(bundles),
    inject: [PrismaShopBundleRepository],
  },
  {
    provide: ADMIN_SHOP_BUNDLES_IO,
    useFactory: (
      createBundle: CreateShopBundleHandler,
      listBundles: ListShopBundlesHandler,
      setActive: SetShopBundleActiveHandler
    ): AdminShopBundlesDeps => ({ createBundle, listBundles, setActive }),
    inject: [CreateShopBundleHandler, ListShopBundlesHandler, SetShopBundleActiveHandler],
  },
];
