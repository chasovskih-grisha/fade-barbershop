// T-3402 · собівартість і маржа: копійки на вході, відсоток від ціни на виході.
import { assertCost, marginOf } from './margin';
import { InvalidShopProductError } from './product-rules';

describe('shop margin (T-3402)', () => {
  it('reports profit and the margin share of the price', () => {
    expect(marginOf(45_000, 74_900)).toEqual({
      cost: 45_000,
      price: 74_900,
      profit: 29_900,
      percent: 39.9,
    });
  });

  it('keeps a promotional sale below cost visible as negative profit', () => {
    expect(marginOf(80_000, 60_000)).toMatchObject({ profit: -20_000, percent: -33.3 });
  });

  it('does not divide by a zero price', () => {
    expect(marginOf(5_000, 0)).toEqual({ cost: 5_000, price: 0, profit: -5_000, percent: 0 });
  });

  it('rejects a fractional or negative cost', () => {
    expect(() => assertCost(-1)).toThrow(InvalidShopProductError);
    expect(() => assertCost(12.5)).toThrow(InvalidShopProductError);
    expect(() => marginOf(1.5, 100)).toThrow(InvalidShopProductError);
  });
});
