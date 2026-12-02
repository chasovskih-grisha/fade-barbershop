// T-3402 · бандл: ціна набору, знижка проти суми частин і заборона
// дублювати варіант або продавати набір дорожче за частини.
import { BUNDLE_KINDS, ShopBundle, assertBundleKind } from './bundle';
import { InvalidShopProductError } from './product-rules';

const oil = { variantId: 'v1', quantity: 1, unitPrice: 30_000 };
const comb = { variantId: 'v2', quantity: 2, unitPrice: 20_000 };
const parts = [oil, comb];

describe('shop bundle (T-3402)', () => {
  it('prices a set below the sum of its parts', () => {
    const bundle = ShopBundle.create({ name: ' Beard kit ', price: 60_000, items: parts });
    expect(bundle.propsSnapshot).toMatchObject({ name: 'Beard kit', kind: 'set', price: 60_000 });
    expect(bundle.itemsTotal()).toBe(70_000);
    expect(bundle.savings()).toBe(10_000);
  });

  it('accepts a visit set with an equal price', () => {
    const bundle = ShopBundle.create({
      name: 'Visit',
      kind: 'visit_set',
      price: 70_000,
      items: parts,
    });
    expect(bundle.propsSnapshot.kind).toBe('visit_set');
    expect(bundle.savings()).toBe(0);
  });

  it('rejects a set that costs more than buying the items separately', () => {
    expect(() => ShopBundle.create({ name: 'Deal', price: 70_001, items: parts })).toThrow(
      InvalidShopProductError
    );
  });

  it('rejects an empty, duplicated or free-quantity item list', () => {
    expect(() => ShopBundle.create({ name: 'Empty', price: 0, items: [] })).toThrow(
      InvalidShopProductError
    );
    expect(() => ShopBundle.create({ name: 'Twin', price: 10_000, items: [oil, oil] })).toThrow(
      InvalidShopProductError
    );
    expect(() =>
      ShopBundle.create({ name: 'Zero', price: 0, items: [{ ...oil, quantity: 0 }] })
    ).toThrow(InvalidShopProductError);
  });

  it('rejects a fractional price and an unknown kind', () => {
    expect(() => ShopBundle.create({ name: 'Half', price: 1.5, items: parts })).toThrow(
      InvalidShopProductError
    );
    expect(() => assertBundleKind('mystery_box')).toThrow(InvalidShopProductError);
    expect(BUNDLE_KINDS.map((kind) => assertBundleKind(kind))).toEqual([...BUNDLE_KINDS]);
  });

  it('deactivates a bundle without losing its items', () => {
    const bundle = ShopBundle.create({ name: 'Kit', price: 50_000, items: parts });
    bundle.setActive(false);
    expect(bundle.propsSnapshot).toMatchObject({ active: false, items: parts });
  });
});
