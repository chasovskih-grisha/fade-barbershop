import type { AddShopVariantHandler, UpdateShopVariantHandler } from '../application/add-variant';
import type { CreateShopProductHandler } from '../application/create-product';
import type { ListShopProductsHandler } from '../application/list-products';
import type { SetShopProductActiveHandler } from '../application/set-product-active';
import type { SetShopStockHandler } from '../application/set-stock';
import type { UpdateShopProductHandler } from '../application/update-product';
import type { UploadShopProductPhotoHandler } from '../application/upload-product-photo';
import type { PrismaShopProductRepository } from './prisma-shop-product.repository';

/** Токен зібраних залежностей адмін-контролерів магазину (провайдер у модулі). */
export const ADMIN_SHOP_PRODUCTS_IO = Symbol('ADMIN_SHOP_PRODUCTS_IO');

export interface AdminShopProductsDeps {
  repo: PrismaShopProductRepository;
  createProduct: CreateShopProductHandler;
  updateProduct: UpdateShopProductHandler;
  setActive: SetShopProductActiveHandler;
  addVariant: AddShopVariantHandler;
  updateVariant: UpdateShopVariantHandler;
  setStock: SetShopStockHandler;
  listProducts: ListShopProductsHandler;
  uploadPhoto: UploadShopProductPhotoHandler;
}

export type ProductDetailsDto = {
  name?: string;
  description?: string | null;
  brand?: string | null;
  category?: string | null;
};

export type CreateProductDto = ProductDetailsDto & { name: string };

export type VariantDto = { name: string; sku: string; price: number };

export type VariantChangesDto = { name?: string; price?: number; active?: boolean };

export type StockDto = { locationId: string; quantity: number };
