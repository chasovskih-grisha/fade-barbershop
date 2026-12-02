import type { ProductKind, ProductSeason } from './catalog-kinds';
import type { ShopVariantProps } from './variant';

export interface ShopProductProps {
  id: string;
  name: string;
  description: string | null;
  brand: string | null;
  category: string | null;
  /** Фізичний товар, сертифікат, підписка або digital (T-3402). */
  kind: ProductKind;
  /** Сезон полки; `all_year` — товар доступний завжди (T-3402). */
  season: ProductSeason;
  /** Публічний URL із медіа-бакета (CDN), без підписів і query (SHOP-003). */
  photoUrl: string | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  variants: ShopVariantProps[];
}

/** Редаговані поля картки товару; `undefined` — «не змінювати». */
export interface ShopProductDetails {
  name?: string;
  description?: string | null;
  brand?: string | null;
  category?: string | null;
  kind?: string;
  season?: string;
}
