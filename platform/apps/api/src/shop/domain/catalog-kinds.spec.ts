// T-3402 · види й сезони товару: digital не тримає стік, сезон — календарний.
import {
  PRODUCT_KINDS,
  PRODUCT_SEASONS,
  assertProductKind,
  assertProductSeason,
  inSeason,
  isDigital,
} from './catalog-kinds';
import { InvalidShopProductError } from './product-rules';

describe('shop product kind and season (T-3402)', () => {
  it('accepts every declared kind and normalises case and spaces', () => {
    expect(PRODUCT_KINDS.map((kind) => assertProductKind(` ${kind.toUpperCase()} `))).toEqual([
      ...PRODUCT_KINDS,
    ]);
  });

  it('rejects a kind that is not in the catalog vocabulary', () => {
    expect(() => assertProductKind('merch')).toThrow(InvalidShopProductError);
    expect(() => assertProductSeason('monsoon')).toThrow(InvalidShopProductError);
  });

  it('treats only physical goods as stocked', () => {
    expect(PRODUCT_KINDS.filter((kind) => !isDigital(kind))).toEqual(['physical']);
  });

  it('maps each season to its months, winter crossing the year', () => {
    expect(PRODUCT_SEASONS.filter((season) => inSeason(season, 1))).toEqual(['all_year', 'winter']);
    expect(PRODUCT_SEASONS.filter((season) => inSeason(season, 7))).toEqual(['all_year', 'summer']);
    expect(inSeason('winter', 12)).toBe(true);
    expect(inSeason('winter', 9)).toBe(false);
    expect(inSeason('all_year', 11)).toBe(true);
  });

  it('does not match a month outside the calendar', () => {
    expect(inSeason('summer', 13)).toBe(false);
    expect(inSeason('summer', 6.5)).toBe(false);
  });
});
