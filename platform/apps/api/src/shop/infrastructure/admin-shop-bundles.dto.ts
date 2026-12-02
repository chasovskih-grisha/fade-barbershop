import type {
  CreateShopBundleHandler,
  ListShopBundlesHandler,
  SetShopBundleActiveHandler,
} from '../application/bundles';

/** Токен зібраних залежностей адмін-контролера бандлів (провайдер у модулі). */
export const ADMIN_SHOP_BUNDLES_IO = Symbol('ADMIN_SHOP_BUNDLES_IO');

export interface AdminShopBundlesDeps {
  createBundle: CreateShopBundleHandler;
  listBundles: ListShopBundlesHandler;
  setActive: SetShopBundleActiveHandler;
}

export type BundleItemDto = { variantId: string; quantity: number };

/** Позиції без ціни: ціну одиниці беремо з варіанта, запит її не призначає. */
export type CreateBundleDto = {
  name: string;
  kind?: string;
  price: number;
  items: BundleItemDto[];
};
