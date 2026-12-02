import { Module } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { AdminSessionGuard } from '../../identity/infrastructure/admin-session.guard';
import { PrismaUserRepository } from '../../identity/infrastructure/prisma-adapters';
import { PrismaSessionRepository } from '../../identity/infrastructure/prisma-session-repository';
import { PUBLIC_MEDIA_STORAGE } from '../../shared/media/public-media-storage';
import { S3PublicMediaStorage } from '../../shared/media/s3-public-media-storage';
import { AddShopVariantHandler, UpdateShopVariantHandler } from '../application/add-variant';
import { CreateShopProductHandler } from '../application/create-product';
import { ListShopProductsHandler } from '../application/list-products';
import { SetShopProductActiveHandler } from '../application/set-product-active';
import { SetShopStockHandler } from '../application/set-stock';
import { UpdateShopProductHandler } from '../application/update-product';
import { UploadShopProductPhotoHandler } from '../application/upload-product-photo';
import { AdminShopBundlesController } from './admin-shop-bundles.controller';
import { AdminShopProductsController } from './admin-shop-products.controller';
import { AdminShopReservationsController } from './admin-shop-reservations.controller';
import { AdminShopVariantsController } from './admin-shop-variants.controller';
import { ADMIN_SHOP_PRODUCTS_IO } from './admin-shop-products.dto';
import type { AdminShopProductsDeps } from './admin-shop-products.dto';
import { SHOP_BUNDLE_PROVIDERS } from './shop-bundle.providers';
import { PrismaShopProductRepository } from './prisma-shop-product.repository';
import { SHOP_CART_PROVIDERS } from './shop-cart.providers';
import { ShopCartController } from './shop-cart.controller';
import { ShopOrdersController } from './shop-orders.controller';
import { orderingIO } from './shop-ordering-io.provider';
import { SHOP_ORDERING_PROVIDERS } from './shop-ordering.providers';
import { ShopReservationsController } from './shop-reservations.controller';
import { ShopReservationExpiryWorker } from './shop-reservation-expiry.worker';

const productHandler = <T>(
  token: new (...args: never[]) => T,
  factory: (repo: PrismaShopProductRepository) => T
) => ({
  provide: token,
  useFactory: factory,
  inject: [PrismaShopProductRepository],
});

const adminShopIO = {
  provide: ADMIN_SHOP_PRODUCTS_IO,
  useFactory: (...deps: unknown[]): AdminShopProductsDeps => ({
    repo: deps[0] as PrismaShopProductRepository,
    createProduct: deps[1] as CreateShopProductHandler,
    updateProduct: deps[2] as UpdateShopProductHandler,
    setActive: deps[3] as SetShopProductActiveHandler,
    addVariant: deps[4] as AddShopVariantHandler,
    updateVariant: deps[5] as UpdateShopVariantHandler,
    setStock: deps[6] as SetShopStockHandler,
    listProducts: deps[7] as ListShopProductsHandler,
    uploadPhoto: deps[8] as UploadShopProductPhotoHandler,
  }),
  inject: [
    PrismaShopProductRepository,
    CreateShopProductHandler,
    UpdateShopProductHandler,
    SetShopProductActiveHandler,
    AddShopVariantHandler,
    UpdateShopVariantHandler,
    SetShopStockHandler,
    ListShopProductsHandler,
    UploadShopProductPhotoHandler,
  ],
};

/** Контекст `shop` (T-270, T-271, T-274): товари, резерв, кошик, замовлення. */
@Module({
  controllers: [
    AdminShopBundlesController,
    AdminShopProductsController,
    AdminShopVariantsController,
    AdminShopReservationsController,
    ShopCartController,
    ShopOrdersController,
    ShopReservationsController,
  ],
  providers: [
    PrismaService,
    PrismaShopProductRepository,
    ...SHOP_BUNDLE_PROVIDERS,
    { provide: PUBLIC_MEDIA_STORAGE, useClass: S3PublicMediaStorage },
    productHandler(CreateShopProductHandler, (repo) => new CreateShopProductHandler(repo)),
    productHandler(UpdateShopProductHandler, (repo) => new UpdateShopProductHandler(repo)),
    productHandler(SetShopProductActiveHandler, (repo) => new SetShopProductActiveHandler(repo)),
    productHandler(AddShopVariantHandler, (repo) => new AddShopVariantHandler(repo)),
    productHandler(UpdateShopVariantHandler, (repo) => new UpdateShopVariantHandler(repo)),
    productHandler(SetShopStockHandler, (repo) => new SetShopStockHandler(repo)),
    productHandler(ListShopProductsHandler, (repo) => new ListShopProductsHandler(repo)),
    {
      provide: UploadShopProductPhotoHandler,
      useFactory: (repo: PrismaShopProductRepository, media: S3PublicMediaStorage) =>
        new UploadShopProductPhotoHandler(repo, media),
      inject: [PrismaShopProductRepository, PUBLIC_MEDIA_STORAGE],
    },
    adminShopIO,
    ...SHOP_CART_PROVIDERS,
    ...SHOP_ORDERING_PROVIDERS,
    orderingIO,
    ShopReservationExpiryWorker,
    // Залежності для AdminSessionGuard (HTTP-гард для адмін-сесій)
    PrismaSessionRepository,
    PrismaUserRepository,
    { provide: AdminSessionGuard, useClass: AdminSessionGuard },
  ],
  exports: [PrismaShopProductRepository],
})
export class ShopModule {}
