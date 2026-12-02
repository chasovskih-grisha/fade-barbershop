// Види й сезони товару (T-3402 · shop.md §Catalog). Фізичний товар живе на
// полиці, digital (сертифікат, підписка) не має залишку, а сезонний зникає з
// вітрини поза своїм сезоном — без ручного вимкнення.
import { InvalidShopProductError } from './product-rules';

export const PRODUCT_KINDS = ['physical', 'digital', 'certificate', 'subscription'] as const;
export type ProductKind = (typeof PRODUCT_KINDS)[number];

export const PRODUCT_SEASONS = ['all_year', 'spring', 'summer', 'autumn', 'winter'] as const;
export type ProductSeason = (typeof PRODUCT_SEASONS)[number];

/** Місяці сезону (1–12); зима переходить через рік. */
const SEASON_MONTHS: Record<Exclude<ProductSeason, 'all_year'>, readonly number[]> = {
  spring: [3, 4, 5],
  summer: [6, 7, 8],
  autumn: [9, 10, 11],
  winter: [12, 1, 2],
};

export function assertProductKind(value: string): ProductKind {
  const kind = PRODUCT_KINDS.find((entry) => entry === value.trim().toLowerCase());
  if (!kind) throw new InvalidShopProductError(`Unknown product kind ${value}`);
  return kind;
}

export function assertProductSeason(value: string): ProductSeason {
  const season = PRODUCT_SEASONS.find((entry) => entry === value.trim().toLowerCase());
  if (!season) throw new InvalidShopProductError(`Unknown product season ${value}`);
  return season;
}

/** Digital-товар не має фізичного залишку: продається й без стоку. */
export function isDigital(kind: ProductKind): boolean {
  return kind !== 'physical';
}

export function inSeason(season: ProductSeason, month: number): boolean {
  if (season === 'all_year') return true;
  return Number.isInteger(month) && SEASON_MONTHS[season].includes(month);
}
